/**
 * Light and dark (2026-12-13 Eric). The choice is system, light or dark,
 * kept in the browser like the language. The page draws from
 * html[data-theme] (always the resolved light or dark), set before paint by
 * THEME_INIT in app/layout.tsx and kept up to date here.
 *
 * The DeepSeek Harness panel passes the Harness's own scheme as ?theme= and
 * posts THEME_MESSAGE when the user switches it there, so the panel follows
 * the chat window. The address is for that one page and is never stored.
 */
export type ThemePref = "system" | "light" | "dark";
export type Theme = "light" | "dark";

export const THEME_PREFS: readonly ThemePref[] = ["system", "light", "dark"];
export const THEME_STORAGE_KEY = "oltc-selector-theme";
export const THEME_MESSAGE = "oltc-selector:theme";
/** The browser bar's colour per theme: the header's background. */
export const THEME_BAR: Record<Theme, string> = { light: "#ffffff", dark: "#161618" };

export function isThemePref(v: unknown): v is ThemePref {
  return v === "system" || v === "light" || v === "dark";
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

export function resolveTheme(p: ThemePref): Theme {
  return p === "system" ? systemTheme() : p;
}

/** Draw the page in this theme: the root attribute, native controls, the browser bar. */
export function applyTheme(t: Theme): void {
  const d = document.documentElement;
  if (d.dataset.theme !== t) d.dataset.theme = t;
  d.style.colorScheme = t;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute("content", THEME_BAR[t]);
  });
}

/**
 * Runs in <head> before paint, so a dark page never flashes white: the
 * address, else the stored choice, else the system.
 */
export const THEME_INIT = `(function(){try{var t=null;try{t=new URLSearchParams(location.search).get("theme")}catch(e){}if(t!=="light"&&t!=="dark"){var p=null;try{p=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}t=p==="light"||p==="dark"?p:(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t}catch(e){}})();`;
