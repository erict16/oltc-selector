import { css } from "./css";

/**
 * How hard the glass frosts, written out in each rule and never as a custom property: Safari up to 18 drops
 * -webkit-backdrop-filter when its value is a var(), and the animals then stand behind the text character by character.
 * On a narrow screen they swim right behind the text, so it frosts harder there, dimmed on black and lifted on paper
 * for the contrast (lib/looks.test.ts).
 */
export const FROST = {
  pixel: { wide: "blur(9px) brightness(1.12)", narrow: "blur(20px) saturate(1.3) brightness(0.8)" },
  "pixel-light": { wide: "blur(10px)", narrow: "blur(20px) saturate(1.3) brightness(1.06)" },
} as const;
/** One selector each: a ::before inside :is() would drop out. */
const frost = (width: "wide" | "narrow", ...on: string[]) => Object.entries(FROST)
  .map(([look, f]) => `${on.map((s) => `html[data-look="${look}"] ${s}`).join(", ")} { -webkit-backdrop-filter: ${f[width]}; backdrop-filter: ${f[width]}; }`).join("\n");
const CARDS = ".page :is(.sheet-section, .plate)::before";

/**
 * The two seas under the theme menu's rule (2026-12-29 Eric): sharks,
 * jellyfish and a diver drawn live in characters behind frosted cards, black
 * (html[data-look="pixel"]) or on paper (html[data-look="pixel-light"]).
 * html[data-theme] stays light or dark beside html[data-look], so the rules
 * for the two schemes still hold underneath. The animals are drawn by
 * components/DeepSea.tsx; what swims behind a card shows through it as a soft
 * shape. lib/looks.test.ts checks the colour roles and the contrast.
 */
export const looks = css`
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

  --sea: #000;
  --bar-top: #05080c;
  --bar-ground: var(--bar-top);
  --bar-tint: var(--surface-3);
  --bar-tint-2: var(--surface-hover);
  --bar-top-line: #131c24;
  --glass: rgb(5 9 16 / 0.6);
  --glass-edge: inset 0 0 0 1px rgb(150 190 210 / 0.2), 0 0 60px -20px rgb(60 120 150 / 0.25);
  --well: rgb(10 22 33 / 0.6);
  --well-open: rgb(14 32 46 / 0.8);
  --well-line: rgb(130 170 195 / 0.24);
  --well-hover: rgb(150 200 220 / 0.5);
  --well-glow: 0 0 18px -4px rgb(147 209 220 / 0.45);
  --pill: rgb(14 28 40 / 0.7);
  --pill-hover: rgb(28 52 70 / 0.85);
  --sketch-ground: rgb(8 17 26 / 0.45);
  --tile-track: rgb(150 185 205 / 0.13);
  --tile-fill: linear-gradient(90deg, #53697a, #d5e2ec);
  --menu-edge: 0 0 0 1px rgb(150 190 210 / 0.26), 0 18px 50px -12px #000;
}

html[data-look="pixel-light"] {
  --color-paper: #f5f6f6;
  --color-card-rule: #d9dfe3;
  --color-ink: #18212b;
  --color-ink-2: #323e4a;
  --color-muted: #465360;
  --color-rule: #d8dee2;
  --color-rule-2: #cad2d8;
  --color-accent: #235a80;
  --color-accent-ink: #ffffff;
  --color-ok: #1d6144;
  --color-warn: #774b11;
  --color-warn-bg: rgb(190 140 50 / 0.12);
  --color-danger: #96302b;
  --color-control-line: #c3ccd3;
  --color-accent-strong: #1a4766;
  --surface: #fbfcfc;
  --surface-rgb: 251 252 252;
  --surface-2: #f3f5f6;
  --surface-3: #e7ebee;
  --surface-hover: #dfe6ea;
  --doc-bg: #fbfcfc;
  --ink-rgb: 24 33 43;
  --shadow-rgb: 40 60 78;
  --on-ink: #ffffff;
  --ink-hover: #2c3947;
  --icon-soft: #6f7d89;
  --control-hover-line: #93a3b0;
  --sketch-dot: #dce3e8;
  --land-title-end: #465360;
  --caution-ink: #5f3d10;
  --pulse-hi: #3f7da6;
  --pulse-lo: #cfdde6;
  --bar-fill: #5d7488;

  --sea: #f5f6f6;
  --bar-top: #fbfcfc;
  --bar-ground: var(--bar-top);
  --bar-tint: var(--surface-3);
  --bar-tint-2: var(--surface-hover);
  --bar-top-line: #e0e5e8;
  --glass: rgb(247 249 249 / 0.7);
  --glass-edge: inset 0 0 0 1px rgb(120 145 165 / 0.32), 0 14px 40px -24px rgb(40 62 82 / 0.4);
  --well: rgb(255 255 255 / 0.66);
  --well-open: #ffffff;
  --well-line: rgb(86 112 134 / 0.3);
  --well-hover: rgb(60 92 118 / 0.6);
  --well-glow: 0 0 0 3px rgb(35 90 128 / 0.13);
  --pill: rgb(255 255 255 / 0.74);
  --pill-hover: #ffffff;
  --sketch-ground: rgb(255 255 255 / 0.62);
  --tile-track: rgb(70 95 115 / 0.15);
  --tile-fill: linear-gradient(90deg, #9fb0bd, #40566a);
  --menu-edge: 0 0 0 1px rgb(100 125 145 / 0.3), 0 18px 44px -14px rgb(40 62 82 / 0.38);
}

html[data-look] .selector-page { position: relative; isolation: isolate; background: var(--sea); }
html[data-look] ::selection { background: color-mix(in srgb, var(--color-accent) 28%, transparent); }
html[data-look] .pulse { background: var(--surface); }
html[data-look] #pulse-fill stop { stop-color: var(--bar-fill); }
html[data-look] .cli {
  --cli-accent-soft: color-mix(in srgb, var(--color-accent) 8%, var(--surface));
  --cli-accent-line: color-mix(in srgb, var(--color-accent) 32%, var(--surface));
}
/* As tall as the window with the phone's own bars away, so that scrolling never resizes it. */
.deep-sea { display: none; position: fixed; z-index: -1; inset: 0; width: 100%; height: 100vh; height: 100lvh; pointer-events: none; font-family: var(--font-mono); opacity: 0; transition: opacity 900ms ease-out; }
.deep-sea[data-ready] { opacity: 1; }
html[data-look] .deep-sea { display: block; }
html[data-look] .page .topbar { background: var(--bar-ground); border-bottom-color: var(--bar-top-line); box-shadow: none; }
html[data-look] :is(.brand-name, .card-head h2) { font-weight: 500; }
/* Glass on a layer of its own: on the card itself the blur would trap the menus. */
html[data-look] .page :is(.sheet-section, .plate) { position: relative; border-color: transparent; border-radius: 18px; background: none; box-shadow: none; }
html[data-look] .page :is(.sheet-section, .plate)::before { content: ""; position: absolute; z-index: -1; inset: -1px; border-radius: inherit; background: var(--glass); box-shadow: var(--glass-edge); pointer-events: none; }
${frost("wide", CARDS)}
html[data-look] :is(.form-field, .form-box) { border-radius: 10px; background: var(--well); box-shadow: inset 0 0 0 1px var(--well-line); }
html[data-look] :is(.form-field, .form-box):hover { box-shadow: inset 0 0 0 1px var(--well-hover); }
html[data-look] :is(.form-field[data-open], .insul-row .form-kv .form-box:focus) { background: var(--well-open); box-shadow: inset 0 0 0 1px var(--color-accent), var(--well-glow); }
html[data-look] .insul-row .form-kv .form-box:is([data-refused], [aria-invalid]) { box-shadow: inset 0 0 0 1.5px var(--color-danger); }
html[data-look] :is(.copy-btn, .alt-use) { border-radius: 999px; background: var(--pill); box-shadow: inset 0 0 0 1px var(--well-line); }
html[data-look] :is(.copy-btn, .alt-use):hover { background: var(--pill-hover); box-shadow: inset 0 0 0 1px var(--well-hover); }
/* The swap arrows in the water's own blue, a little heavier than on paper; they glow with the button. */
html[data-look] .alt-pick-icon { color: var(--color-accent); }
html[data-look] .alt-pick-icon svg { stroke-width: 1.6; }
html[data-look] .alt-use:is(:hover, :focus-visible) { box-shadow: inset 0 0 0 1px var(--well-hover), var(--well-glow); }
html[data-look] .alt-use:is(:hover, :focus-visible) .alt-pick-icon { color: var(--color-accent-strong); }
/* A load is a row of the same tiles. */
/* Squares of 6 every 8 px: 8 is a whole number of screen pixels at 125, 150 and 175 % too, so every gap is as wide
   (7 was 10.5 at 150 %, and the gaps took turns). The load ends on a whole square, one at least. */
html[data-look] .basis-row .basis-bar { --tiles: repeating-linear-gradient(90deg, #000 0 6px, transparent 6px 8px); height: 6px; margin-block: -1px; border-radius: 0; background: var(--tile-track); -webkit-mask: var(--tiles); mask: var(--tiles); }
html[data-look] .basis-row .basis-bar i { border-radius: 0; }
@supports (width: round(1%, 1px)) {
  html[data-look] .basis-row .basis-bar i { right: auto; width: calc(max(8px, round(var(--use), 8px)) - 1px); transform: none !important; transition-property: width; }
}
html[data-look] .basis-row:not(.is-tight, .is-over) .basis-bar i { background: var(--tile-fill); }
html[data-look] .plate-badge { background: var(--sketch-ground); box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 40%, transparent); }
/* On paper the same frame, a little paler (2026-12-30 Eric). */
html[data-look="pixel-light"] .plate-badge { box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 30%, transparent); }
html[data-look] .stage-sketch { border: 0; border-radius: 12px; background-color: var(--sketch-ground); box-shadow: inset 0 0 0 1px var(--well-line); }
/* On paper the dots were cut at the right edge: here the grid is a whole number of steps, centred, and even all
   over, behind the winding too. The black sea keeps its own (2026-12-30 Eric). */
html[data-look="pixel-light"] .stage-sketch { position: relative; isolation: isolate; background-image: none; }
html[data-look="pixel-light"] .stage-sketch::before { content: ""; position: absolute; z-index: -1; inset: 0; margin: auto; background: radial-gradient(circle, var(--sketch-dot) 1px, transparent 1.2px) 0 0 / 16px 16px; pointer-events: none; }
@supports (width: round(down, 1%, 1px)) {
  html[data-look="pixel-light"] .stage-sketch::before { width: round(down, 100% - 8px, 16px); height: round(down, 100% - 8px, 16px); }
}
html[data-look] .ui-dmc { --aui-radius-lg: 14px; --aui-radius-sm: 9px; --ui-dmc-radius: 14px; --ui-dmc-row-radius: 9px; --ui-dmc-shadow: var(--menu-edge); }
/* Below two columns the cards cover the window. The glass is a little clearer there and frosts harder (FROST): an animal
   passing behind is a soft light, never characters (2026-12-31 Eric: 稍微透那么一点, 但没之前那么透, 有磨砂玻璃的模糊质感). */
@media (max-width: 1023px) {
  html[data-look="pixel"] { --glass: rgb(5 9 16 / 0.46); }
  html[data-look="pixel-light"] { --glass: rgb(247 249 249 / 0.58); }
  ${frost("narrow", CARDS, ".selector-page .page-foot nav")}
  /* Here the result card clips what runs over it, so its edge has to lie inside. */
  html[data-look] .page .plate::before { inset: 0; }
  html[data-look] .selector-page :is(.page-grid, .sheet) { gap: 1.25rem; }
  /* There is hardly any water beside the cards: a stretch stays open at the end of the page, to look at and to
     touch. The links above it stand on glass, or an animal passing behind takes them away. */
  html[data-look] .selector-page .page-foot { padding-inline: 1.25rem; padding-bottom: calc(4.3125rem + 19svh); }
  html[data-look] .selector-page .page-foot nav { width: fit-content; margin-left: auto; padding-inline: 1rem; border-radius: 999px; background: var(--glass); }
}
/* On a phone the bare icon keeps its round ground, or a fish passing behind takes it away. The 44 px stay for the finger. */
@media (max-width: 439px) {
  html[data-look] .alt-use { position: relative; width: 2.25rem; min-width: 2.25rem; height: 2.25rem; margin-right: 0; border-radius: 999px; }
  html[data-look] .alt-use::after { content: ""; position: absolute; inset: -4px; }
}
`;
