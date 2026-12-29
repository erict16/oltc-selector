/**
 * Light and dark (2026-12-13 Eric), and two looks (2026-12-29). The choice is
 * system, light, dark or a look,
 * kept in the browser like the language. The page draws from
 * html[data-theme] (always the resolved light or dark), set before paint by
 * THEME_INIT in app/layout.tsx and kept up to date here.
 *
 * The DeepSeek Harness panel passes the Harness's own scheme as ?theme= and
 * posts THEME_MESSAGE when the user switches it there. In the panel "system"
 * is the Harness, so it follows the chat window until the user picks a theme
 * in the header. The address is for that one page and is never stored.
 */
export type Theme = "light" | "dark";
/**
 * A look is a living sea (app/styles/looks.ts) on one of the two schemes:
 * html[data-look] beside html[data-theme].
 */
export type Look = "pixel-light" | "pixel";
export type ThemePref = "system" | Theme | Look;

export const LOOK_SCHEME: Record<Look, Theme> = { "pixel-light": "light", pixel: "dark" };
export const LOOKS = Object.keys(LOOK_SCHEME) as readonly Look[];
export const THEME_PREFS: readonly ThemePref[] = ["system", "light", "dark", ...LOOKS];
export const THEME_STORAGE_KEY = "oltc-selector-theme";
export const THEME_MESSAGE = "oltc-selector:theme";
/** The browser bar's colour per theme: the header's background. */
export const THEME_BAR: Record<Theme | Look, string> = {
  light: "#f4f4f5", dark: "#161618", "pixel-light": "#fbfcfc", pixel: "#05080c",
};

export function isThemePref(v: unknown): v is ThemePref {
  return (THEME_PREFS as readonly unknown[]).includes(v);
}

export function lookOf(p: ThemePref): Look | null {
  return p in LOOK_SCHEME ? (p as Look) : null;
}

/** The page address's ?theme= (light or dark only), else null. */
export function addressTheme(): Theme | null {
  try {
    const q = new URLSearchParams(window.location.search).get("theme");
    return q === "light" || q === "dark" ? q : null;
  } catch {
    return null;
  }
}

export function storedThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePref(v)) return v;
  } catch {
    /* blocked storage */
  }
  return "system";
}

export function storeThemePref(p: ThemePref): void {
  try {
    if (p === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, p);
  } catch {
    /* blocked storage */
  }
}

export function systemTheme(): Theme {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

/** `host` is the Harness's scheme, which "system" means in its panel. */
export function resolveTheme(p: ThemePref, host: Theme | null = null): Theme {
  const look = lookOf(p);
  return look ? LOOK_SCHEME[look] : p === "system" ? (host ?? systemTheme()) : (p as Theme);
}

/** Draw the page in this theme and look: the root attributes, native controls, the browser bar. */
export function applyTheme(t: Theme, look: Look | null = null): void {
  const d = document.documentElement;
  if (d.dataset.theme !== t) d.dataset.theme = t;
  if (look) d.dataset.look = look;
  else delete d.dataset.look;
  d.style.colorScheme = t;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute("content", THEME_BAR[look ?? t]);
  });
}

let fades = 0;

/**
 * Changes the whole page under one cross-fade. Without it the ground turns
 * black in a frame while the words are still dark (2026-12-29 Eric: 突然黑屏).
 * No part fades on its own clock meanwhile (html[data-fading], app/styles/base.ts).
 */
export function crossFade(change: () => void | Promise<void>): void {
  const d = document.documentElement;
  const mine = ++fades;
  const done = () => {
    if (mine === fades) delete d.dataset.fading;
  };
  d.dataset.fading = "";
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || document.hidden || !document.startViewTransition) {
    void change();
    window.setTimeout(done, 60);
    return;
  }
  const fade = document.startViewTransition(change);
  // Skipped by a newer one: nothing to report.
  fade.ready.catch(() => {});
  fade.finished.then(done, done);
}

/**
 * Runs in <head> before paint, so a dark page never flashes white: the
 * stored choice, else the address (the Harness), else the system.
 */
export const THEME_INIT = `(function(){try{var t=null,p=null,d=document.documentElement;try{p=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}var k=${JSON.stringify(LOOK_SCHEME)};if(k.hasOwnProperty(p)){d.dataset.look=p;t=k[p]}else if(p==="light"||p==="dark")t=p;else{try{t=new URLSearchParams(location.search).get("theme")}catch(e){}if(t!=="light"&&t!=="dark")t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.dataset.theme=t;d.style.colorScheme=t}catch(e){}})();`;
