import { css } from "./css";

/**
 * Art styles under the theme menu's rule (2026-12-29 Eric: 艺术风格, not a
 * change of colour): ink wash, Bauhaus, Van Gogh and a sea of
 * character pixels. Each has its
 * own picture, lines, controls and bars, and all but pixel their own typeface.
 * html[data-theme] stays light or dark beside html[data-look], so the rules for
 * the two schemes still hold underneath. The picture stands
 * still behind the two columns and the cards slide over it. Pictures and typefaces are in
 * public/looks (sources and licences in its README) and load only with a look.
 * lib/looks.test.ts checks the colour roles, the contrast and the typefaces.
 */
export const looks = css`
@font-face { font-family: "Look Kai"; src: url("looks/wenkai.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "Look Brush"; src: url("looks/mashan.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "Look Sans"; src: url("looks/dm-sans.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }

/* ── What they all share: a picture right across the page under the plain
   header, at its own full size. The cards stand where they do in the light
   theme and simply cover it: never shrink or move the picture to keep it in
   sight (2026-12-29 Eric: 我就是让它被挡住无所谓). ── */
html[data-look] .selector-page { position: relative; isolation: isolate; }
html[data-look] .selector-page::before { content: ""; position: absolute; z-index: -1; inset: 3.5rem 0 auto; pointer-events: none; }
/* These faces run wide in Latin letters: the longest names still fit. */
html:is([data-look="ink"], [data-look="bauhaus"]):not(:lang(zh)) .form-shown { letter-spacing: -0.02em; }
html:is([data-look="ink"], [data-look="bauhaus"]):not(:lang(zh)) .form-field { font-size: 0.8125rem; }
html[data-look] .insul-ground { background: none; }
html[data-look] ::selection { background: color-mix(in srgb, var(--color-accent) 28%, transparent); }
html[data-look] .pulse { background: var(--surface); }
html[data-look] #pulse-fill stop { stop-color: var(--bar-fill); }
html[data-look] .cli {
  --cli-accent-soft: color-mix(in srgb, var(--color-accent) 8%, var(--surface));
  --cli-accent-line: color-mix(in srgb, var(--color-accent) 32%, var(--surface));
}

/* ── Ink wash: Qu Ding's Summer Mountains on xuan paper ───────────────── */
/* Easy to read through the type itself, a medium-weight kai in black ink: no
   filled boxes, no ragged lines (2026-12-29 Eric: 丑八怪). */
html[data-look="ink"] {
  --color-paper: #f3eee2;
  --color-card-rule: #ddd5c4;
  --color-ink: #141516;
  --color-ink-2: #282a2a;
  --color-muted: #4e4b43;
  --color-rule: #d0c6b1;
  --color-rule-2: #b9ae97;
  --color-accent: #2b5a6b;
  --color-accent-ink: #fbf8f0;
  --color-ok: #356149;
  --color-warn: #7d5413;
  --color-warn-bg: #f5e9cd;
  --color-danger: #a5321f;
  --color-control-line: #a89d86;
  --color-accent-strong: #1c4453;
  --surface: #fbf8f0;
  --surface-rgb: 251 248 240;
  --surface-2: #f7f2e7;
  --surface-3: #ebe4d5;
  --surface-hover: #e4dccb;
  --doc-bg: #f7f2e7;
  --ink-rgb: 31 32 33;
  --shadow-rgb: 60 48 28;
  --on-ink: #fbf8f0;
  --ink-hover: #37383a;
  --icon-soft: #6b665a;
  --control-hover-line: #8c8678;
  --sketch-dot: #e6decd;
  --land-title-end: #4b4b49;
  --caution-ink: #5a3f12;
  --pulse-hi: #2b5a6b;
  --pulse-lo: #cfd8d6;
  --bar-fill: #26282a;
  --font-sans: "Look Kai", var(--font-plex-sans, "IBM Plex Sans"), "KaiTi", serif;
  /* The horizontal stroke of three calligraphers, from open typefaces (README). */
  --brush-1: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 60' preserveAspectRatio='none'%3E%3Cpath d='M324.8 3.2Q332.3 0.2 337 0Q341.7 -0.2 357.2 2.2Q372.8 4.2 377.9 6.1Q383.1 8 390.6 13.4Q395.8 17.1 397.5 19.6Q399.1 22.1 399.6 29.6Q401.5 42.4 395.1 47.5Q388.7 52.6 373.2 50.9Q361.5 49.9 360.1 49Q358.6 48.2 331.4 44.1Q304.1 40.1 268.8 40.1Q231.6 40.1 172.6 42.4Q113.5 44.8 102.7 46.8Q57.1 55.9 54.7 58.6Q53.8 60 45.3 60Q36.8 60 32.6 58.3Q24.1 54.9 12.1 46.8Q0.1 38.7 0.1 36.7Q-0.8 35.3 4.6 31.3Q10 27.2 13.3 26.2Q35.9 21.5 54.7 19.3Q73.5 17.1 119.6 14Q157.3 11.7 173.3 10.3Q190.7 9 231.4 7.4Q272.1 5.9 292.3 5.9Q316.8 5.9 324.8 3.2Z'/%3E%3C/svg%3E");
  --brush-2: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 60' preserveAspectRatio='none'%3E%3Cpath d='M400 38.3Q397.7 39.3 395.5 40.5Q393.4 41.8 391.6 42.8Q383.6 47.3 374.7 51.1Q365.8 54.8 355.5 53.8Q327.8 50.3 290.5 47Q253.2 43.8 212.4 43Q171.6 42.3 132.2 47.3Q124.3 48.3 116.1 49.8Q107.9 51.3 99.9 52.8Q75 57.3 50.4 59.6Q25.8 61.8 0 51.8Q14.1 38.8 32.1 30.5Q50.2 22.2 70.3 17.2Q105.5 8.2 140.4 6.4Q175.4 4.6 213.4 1.1Q227.9 -0.4 247.1 0.1Q266.4 0.6 287.2 2.9Q308.1 5.1 327.5 8.7Q347 12.2 362.5 16.7Q370 18.7 377.7 20.4Q385.5 22.2 391.8 26Q398.1 29.7 400 38.3Z'/%3E%3C/svg%3E");
  --brush-3: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 60' preserveAspectRatio='none'%3E%3Cpath d='M352.8 5.9Q362 5.9 377.8 10.3Q393.6 14.6 397.9 18.1Q401.3 21.2 399.1 28.2Q397 35.1 391.6 36.9Q380.9 40.8 363.9 33.4Q357.1 30.3 352.3 32.1Q346.9 35.1 342.1 34.9Q337.2 34.7 335.8 31.7Q333.8 27.3 295.2 27.5Q256.6 27.7 239.6 32.1Q234.8 33.4 230.7 34.3Q226.5 35.1 224.6 35.6Q222.7 36 222.7 35.1Q222.7 33.8 215.9 38Q209.1 42.1 197.9 43.9Q145.5 51.7 124.6 56.5Q115.8 58.3 94 59.6Q74.1 60.9 61.9 58.1Q49.8 55.2 35.7 46.9Q22.6 39.1 11 34.7Q2.2 31.7 0.5 28.6Q-1.2 25.5 2.7 21.2Q11 12 43.5 16.8Q57.1 18.6 66.8 16.8Q85.7 13.3 134.8 8.7Q183.8 4.2 219.7 2.4Q248.4 0.2 250.8 0Q253.2 -0.2 296.9 2.9Q340.6 5.9 352.8 5.9Z'/%3E%3C/svg%3E");
  font-synthesis: none;
}
html[data-look="ink"] :is(.page, .doc-page) { background: var(--color-paper); }
/* One great peak and much empty paper; it shows faintly through the cards,
   thin paper themselves (2026-12-29 Eric: 毫无艺术气息, then 过于重复). */
html[data-look="ink"] .selector-page::before { bottom: 0; background: url("looks/ink.webp") 53% 0 / max(160%, 150vh) auto no-repeat; }
@media (max-width: 1023px) { html[data-look="ink"] .selector-page::before { background-size: 72rem auto; } }
html[data-look="ink"] .page .topbar { background: var(--color-paper); border-bottom-color: transparent; }
/* The brush face has Chinese and plain Latin; the other languages keep the kai. */
html[data-look="ink"]:lang(zh) :is(.brand-name, .card-head h2) { font-family: "Look Brush", "Look Kai", serif; }
html[data-look="ink"] :is(.brand-name, .card-head h2) { font-size: 1.375rem; letter-spacing: 0.04em; font-weight: 400; }
/* A sheet of paper between two strokes of the brush. */
html[data-look="ink"] .page :is(.sheet-section, .plate) { position: relative; border: 0; border-radius: 0; background: rgb(var(--surface-rgb) / 0.9); box-shadow: 0 18px 40px -26px rgb(var(--shadow-rgb) / 0.5); }
html[data-look="ink"] :is(.form-field, .form-box) { border-radius: 0; background: none; box-shadow: inset 0 -1px 0 rgb(var(--ink-rgb) / 0.42); }
html[data-look="ink"] :is(.form-field, .form-box):hover { box-shadow: inset 0 -1px 0 var(--color-ink); }
html[data-look="ink"] :is(.form-field[data-open], .insul-row .form-kv .form-box:focus) { box-shadow: inset 0 -2px 0 var(--color-ink); }
html[data-look="ink"] :is(.copy-btn, .alt-use) { border-radius: 2px; background: none; }
html[data-look="ink"] .plate-type { font-weight: 400; letter-spacing: 0; }
/* A load is one stroke, as long as its share. */
html[data-look="ink"] .basis-row .basis-bar { height: 7px; margin-block: 2px; border-radius: 0; background: linear-gradient(rgb(var(--ink-rgb) / 0.22), rgb(var(--ink-rgb) / 0.22)) center / 100% 1px no-repeat; }
/* A written stroke each, no two alike. */
html[data-look="ink"] .basis-row { --stroke: var(--brush-1); }
html[data-look="ink"] .basis-row:nth-child(2) { --stroke: var(--brush-2); }
html[data-look="ink"] .basis-row:nth-child(3) { --stroke: var(--brush-3); }
html[data-look="ink"] .basis-row .basis-bar i { border-radius: 0; -webkit-mask: var(--stroke) center / 100% 100% no-repeat; mask: var(--stroke) center / 100% 100% no-repeat; }
html[data-look="ink"] .plate-badge { border-radius: 999px; background: none; box-shadow: inset 0 0 0 1.5px currentColor; }
/* The one touch of cinnabar: where the switch sits. */
html[data-look="ink"] .stage-sketch { --color-accent: #ad3520; --color-accent-strong: #ad3520; border: 0; border-radius: 0; background: none; }
html[data-look="ink"] .stage-sketch svg { stroke-linecap: round; }
html[data-look="ink"] .page .caution-list { border-radius: 0; }

/* ── Bauhaus: three shapes, three primaries, black rules ──────────────── */
html[data-look="bauhaus"] {
  --color-paper: #f2f2f0;
  --color-card-rule: #141414;
  --color-ink: #0a0a0a;
  --color-ink-2: #1c1c1c;
  --color-muted: #474747;
  --color-rule: #141414;
  --color-rule-2: #141414;
  --color-accent: #1f4e9e;
  --color-accent-ink: #ffffff;
  --color-ok: #1d6b40;
  --color-warn: #7d4e00;
  --color-warn-bg: #fbdc72;
  --color-danger: #b92a1e;
  --color-control-line: #141414;
  --color-accent-strong: #173d7e;
  --surface: #ffffff;
  --surface-rgb: 255 255 255;
  --surface-2: #f6f6f4;
  --surface-3: #e8e8e6;
  --surface-hover: #f3b61f;
  --doc-bg: #f2f2f0;
  --ink-rgb: 10 10 10;
  --shadow-rgb: 10 10 10;
  --on-ink: #ffffff;
  --ink-hover: #333333;
  --icon-soft: #5a5a5a;
  --control-hover-line: #4a4a4a;
  --sketch-dot: #d9d9d7;
  --land-title-end: #333333;
  --caution-ink: #241a00;
  --pulse-hi: #1f4e9e;
  --pulse-lo: #f3b61f;
  --bar-fill: #1f4e9e;
  --font-sans: "Look Sans", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
}
html[data-look="bauhaus"] .selector-page::before { height: 10rem; background: url("looks/bauhaus.svg") center top / auto 100% repeat-x; border-bottom: 3px solid #141414; }
html[data-look="bauhaus"] .page .topbar { margin-bottom: -2px; background: var(--surface); border-bottom: 3px solid #141414; box-shadow: none; }
html[data-look="bauhaus"]:lang(vi) { --font-sans: var(--font-plex-sans, "IBM Plex Sans"), sans-serif; }
html[data-look="bauhaus"] .brand-name { font-size: 1.125rem; font-weight: 800; }
html[data-look="bauhaus"] .page :is(.sheet-section, .plate) { border: 3px solid #141414; border-radius: 0; box-shadow: none; }
html[data-look="bauhaus"] .card-head h2 { display: flex; align-items: center; gap: 0.625rem; font-size: 1.125rem; font-weight: 800; }
html[data-look="bauhaus"] .form-panel .card-head h2::before { content: ""; flex: none; width: 1rem; height: 1rem; background: #1f4e9e; }
html[data-look="bauhaus"] .form-panel .sheet-section:nth-child(2) .card-head h2::before { border-radius: 50%; background: #d5382c; }
html[data-look="bauhaus"] .form-panel .sheet-section:nth-child(3) .card-head h2::before { clip-path: polygon(50% 0, 100% 100%, 0 100%); background: #f3b61f; }
html[data-look="bauhaus"] :is(.form-field, .form-box, .copy-btn, .alt-use) { border-radius: 0; box-shadow: inset 0 0 0 1.5px #141414; }
html[data-look="bauhaus"] :is(.form-field, .copy-btn, .alt-use):hover, html[data-look="bauhaus"] .form-field[data-open] { background: #f3b61f; color: #141414; box-shadow: inset 0 0 0 1.5px #141414; }
html[data-look="bauhaus"] .insul-row .form-kv .form-box:focus { box-shadow: inset 0 0 0 3px #1f4e9e; }
html[data-look="bauhaus"] :is(.form-field:hover, .form-field[data-open]) .form-chevron { color: #141414; }
html[data-look="bauhaus"] .plate-type { font-weight: 700; letter-spacing: -0.01em; }
html[data-look="bauhaus"] .basis-row .basis-bar { height: 12px; border-radius: 0; background: var(--surface); box-shadow: inset 0 0 0 1.5px #141414; }
html[data-look="bauhaus"] .basis-row .basis-bar i { border-radius: 0; }
html[data-look="bauhaus"] .basis-row:nth-child(2):not(.is-tight, .is-over) .basis-bar i { background: #d5382c; }
html[data-look="bauhaus"] .basis-row:nth-child(3):not(.is-tight, .is-over) .basis-bar i { background: #f3b61f; }
html[data-look="bauhaus"] .plate-badge { border-radius: 0; background: var(--surface); box-shadow: inset 0 0 0 1.5px currentColor; font-weight: 600; }
html[data-look="bauhaus"] .stage-sketch { border: 1.5px solid #141414; border-radius: 0; background: var(--surface-2); }
html[data-look="bauhaus"] .page .caution-list { border-radius: 0; }

/* ── Van Gogh's self-portrait of 1889: swirls of blue-green, a blue contour,
   the beard's orange; every load is one of his own strokes ──────────── */
html[data-look="gogh"] {
  --color-paper: #e9efe0;
  --color-card-rule: #33587f;
  --color-ink: #1f3145;
  --color-ink-2: #33475c;
  --color-muted: #54645f;
  --color-rule: #d3dac6;
  --color-rule-2: #bccab8;
  --color-accent: #2b5a86;
  --color-accent-ink: #fffdf3;
  --color-ok: #2a6846;
  --color-warn: #7a4a08;
  --color-warn-bg: #f3dcae;
  --color-danger: #a93422;
  --color-control-line: #8fa99f;
  --color-accent-strong: #234b72;
  --surface: #fbf8ea;
  --surface-rgb: 251 248 234;
  --surface-2: #f1f1df;
  --surface-3: #dfe8d9;
  --surface-hover: #e6eede;
  --doc-bg: #edf1e2;
  --ink-rgb: 31 49 69;
  --shadow-rgb: 31 58 74;
  --on-ink: #fbf8ea;
  --ink-hover: #33475c;
  --icon-soft: #61746f;
  --control-hover-line: #5d7f8c;
  --sketch-dot: #cdd8c6;
  --land-title-end: #33587f;
  --caution-ink: #4b3208;
  --pulse-hi: #c2671f;
  --pulse-lo: #a7c3b6;
  --bar-fill: #2b5a86;
  /* Canvas between the strokes. */
  --canvas: repeating-linear-gradient(0deg, rgb(92 84 52 / 0.02) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgb(92 84 52 / 0.02) 0 1px, transparent 1px 3px);
  /* A contour drawn by hand is never quite square. */
  --hand: 7px 11px 8px 12px / 10px 7px 12px 8px;
}
html[data-look="gogh"] .selector-page { background: #c1d4c9; }
html[data-look="gogh"] .doc-page { background: var(--doc-bg); }
/* His head lies behind the result card, so that no gap shows a slice of it. */
html[data-look="gogh"] .selector-page::before { bottom: 0; background: linear-gradient(rgb(255 254 248 / 0.3) 0 0), url("looks/gogh.webp") left top / max(130%, 78rem) auto no-repeat; }
@media (max-width: 1023px) { html[data-look="gogh"] .selector-page::before { bottom: auto; height: 87rem; -webkit-mask-image: linear-gradient(#000 60%, transparent); mask-image: linear-gradient(#000 60%, transparent); } }
html[data-look="gogh"] .page .topbar { margin-bottom: -1px; background: var(--canvas), var(--surface); border-bottom: 2px solid #33587f; box-shadow: none; }
html[data-look="gogh"] :is(.brand-name, .card-head h2) { font-family: "Look Kai", var(--font-plex-sans, "IBM Plex Sans"), "KaiTi", serif; font-size: 1.1875rem; font-weight: 400; letter-spacing: 0.03em; font-synthesis: none; }
html[data-look="gogh"] .card-head h2 { color: #a3470f; }
html[data-look="gogh"] .page :is(.sheet-section, .plate) { border: 2px solid #33587f; border-radius: var(--hand); background: var(--canvas), var(--surface); box-shadow: 0 8px 20px -10px rgb(20 48 66 / 0.55); }
html[data-look="gogh"] :is(.form-field, .form-box, .copy-btn, .alt-use) { border-radius: var(--hand); box-shadow: inset 0 0 0 1px var(--color-control-line); }
html[data-look="gogh"] :is(.form-field, .copy-btn, .alt-use):hover, html[data-look="gogh"] .form-field[data-open] { background: var(--surface-hover); box-shadow: inset 0 0 0 1.5px #33587f; }
html[data-look="gogh"] .insul-row .form-kv .form-box:focus { box-shadow: inset 0 0 0 2px #33587f; }
html[data-look="gogh"] .basis-row .basis-bar { height: 10px; border-radius: 6px 9px 7px 10px / 5px; background: var(--surface-3); }
html[data-look="gogh"] .basis-row .basis-bar i { border-radius: 5px 9px 4px 10px / 5px; }
html[data-look="gogh"] .basis-row:not(.is-tight, .is-over) .basis-bar i { background: #2b5a86 url("looks/gogh-strokes.webp") left 0 / 300px 30px; }
html[data-look="gogh"] .basis-row:nth-child(2):not(.is-tight, .is-over) .basis-bar i { background-color: #c2671f; background-position-y: -10px; }
html[data-look="gogh"] .basis-row:nth-child(3):not(.is-tight, .is-over) .basis-bar i { background-color: #4f7f6d; background-position-y: -20px; }
html[data-look="gogh"] .stage-sketch { border: 1.5px solid #8fa99f; border-radius: var(--hand); }

/* ── Pixel: a black sea of characters under frosted glass ─────────────── */
/* The animals are drawn by components/DeepSea.tsx, live; what swims behind a
   card shows through it as a soft glow. */
html[data-look="pixel"] {
  --color-paper: #000000;
  --color-card-rule: #1c2731;
  --color-ink: #edf3f6;
  --color-ink-2: #c6d1d9;
  --color-muted: #a8b8c4;
  --color-rule: #1b252e;
  --color-rule-2: #2b3945;
  --color-accent: #93d1dc;
  --color-accent-ink: #04080c;
  --color-ok: #8fd3b4;
  --color-warn: #e6c583;
  --color-warn-bg: rgb(230 197 131 / 0.08);
  --color-danger: #f29a92;
  --color-control-line: #2c3b47;
  --color-accent-strong: #b7e4eb;
  --surface: #060a10;
  --surface-rgb: 6 10 16;
  --surface-2: #0a1017;
  --surface-3: #15202a;
  --surface-hover: #1a2833;
  --doc-bg: #04070b;
  --ink-rgb: 237 243 246;
  --shadow-rgb: 0 0 0;
  --on-ink: #04080c;
  --ink-hover: #ffffff;
  --icon-soft: #7b8d9a;
  --control-hover-line: #4d6676;
  --sketch-dot: #1b2731;
  --land-title-end: #9fb4c2;
  --caution-ink: #ecd3a2;
  --pulse-hi: #93d1dc;
  --pulse-lo: #17303a;
  --bar-fill: #a9bccb;
  --glass: rgb(5 9 16 / 0.6);
}
html[data-look="pixel"] .selector-page { background: #000; }
/* As tall as the window with the phone's own bars away, so that scrolling never resizes it. */
.deep-sea { display: none; position: fixed; z-index: -1; inset: 0; width: 100%; height: 100vh; height: 100lvh; pointer-events: none; font-family: var(--font-mono); opacity: 0; transition: opacity 900ms ease-out; }
.deep-sea[data-ready] { opacity: 1; }
html[data-look="pixel"] .deep-sea { display: block; }
html[data-look="pixel"] .page .topbar { background: #05080c; border-bottom-color: #131c24; box-shadow: none; }
html[data-look="pixel"] :is(.brand-name, .card-head h2) { font-weight: 500; }
/* Glass on a layer of its own: on the card itself the blur would trap the menus. */
html[data-look="pixel"] .page :is(.sheet-section, .plate) { position: relative; border: 0; border-radius: 18px; background: none; box-shadow: none; }
html[data-look="pixel"] .page :is(.sheet-section, .plate)::before { content: ""; position: absolute; z-index: -1; inset: 0; border-radius: inherit; background: var(--glass); -webkit-backdrop-filter: blur(9px) brightness(1.12); backdrop-filter: blur(9px) brightness(1.12); box-shadow: inset 0 0 0 1px rgb(150 190 210 / 0.2), 0 0 60px -20px rgb(60 120 150 / 0.25); pointer-events: none; }
html[data-look="pixel"] :is(.form-field, .form-box) { border-radius: 10px; background: rgb(10 22 33 / 0.6); box-shadow: inset 0 0 0 1px rgb(130 170 195 / 0.24); }
html[data-look="pixel"] :is(.form-field, .form-box):hover { box-shadow: inset 0 0 0 1px rgb(150 200 220 / 0.5); }
html[data-look="pixel"] :is(.form-field[data-open], .insul-row .form-kv .form-box:focus) { background: rgb(14 32 46 / 0.8); box-shadow: inset 0 0 0 1px #93d1dc, 0 0 18px -4px rgb(147 209 220 / 0.45); }
html[data-look="pixel"] :is(.copy-btn, .alt-use) { border-radius: 999px; background: rgb(14 28 40 / 0.7); box-shadow: inset 0 0 0 1px rgb(150 195 215 / 0.32); }
html[data-look="pixel"] :is(.copy-btn, .alt-use):hover { background: rgb(28 52 70 / 0.85); box-shadow: inset 0 0 0 1px rgb(170 215 230 / 0.6); }
/* A load is a row of the same tiles. */
html[data-look="pixel"] .basis-row .basis-bar { --tiles: repeating-linear-gradient(90deg, #000 0 6px, transparent 6px 7px); height: 10px; border-radius: 0; background: rgb(150 185 205 / 0.13); -webkit-mask: var(--tiles); mask: var(--tiles); }
html[data-look="pixel"] .basis-row .basis-bar i { border-radius: 0; }
html[data-look="pixel"] .basis-row:not(.is-tight, .is-over) .basis-bar i { background: linear-gradient(90deg, #53697a, #d5e2ec); }
html[data-look="pixel"] .plate-badge { background: rgb(14 28 40 / 0.5); box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 40%, transparent); }
html[data-look="pixel"] .stage-sketch { border: 0; border-radius: 12px; background-color: rgb(8 17 26 / 0.45); box-shadow: inset 0 0 0 1px rgb(130 170 195 / 0.16); }

/* Menus follow the style of the fields. */
html[data-look] .ui-dmc { --aui-radius-lg: 0px; --aui-radius-sm: 0px; --ui-dmc-radius: 2px; --ui-dmc-row-radius: 0px; }
html[data-look="gogh"] .ui-dmc { --ui-dmc-shadow: 0 0 0 1.5px #33587f, 0 12px 26px -10px rgb(20 48 66 / 0.5); --ui-dmc-glow: #e0eadb; }
html[data-look="bauhaus"] .ui-dmc { --ui-dmc-shadow: 0 0 0 3px #141414; --ui-dmc-glow: #f3b61f; }
html[data-look="pixel"] .ui-dmc { --aui-radius-lg: 14px; --aui-radius-sm: 9px; --ui-dmc-radius: 14px; --ui-dmc-row-radius: 9px; --ui-dmc-shadow: 0 0 0 1px rgb(150 190 210 / 0.26), 0 18px 50px -12px #000; }
html[data-look]:not([data-look="pixel"]) :is(.form-type, .form-type-unit) { border-radius: 0; }
@media (max-width: 639px) {
  html[data-look="ink"] :is(.brand-name) { font-size: 1.1875rem; }
  html[data-look="pixel"] .alt-use { background: none; box-shadow: none; }
}
`;
