"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import {
  addressTheme,
  applyTheme,
  crossFade,
  isThemePref,
  lookOf,
  LOOK_SCHEME,
  resolveTheme,
  storedThemePref,
  storeThemePref,
  systemTheme,
  THEME_MESSAGE,
  THEME_STORAGE_KEY,
  type Look,
  type Theme,
  type ThemePref,
} from "@/lib/theme";

interface ThemeState {
  /** What the user chose: system, light, dark or a look. */
  pref: ThemePref;
  /** What the page is drawn in. */
  theme: Theme;
  /** The art style on screen, if any. */
  look: Look | null;
  setPref: (p: ThemePref) => void;
}

/** The sea comes in with its page, not after it; a slow network waits no longer than this. */
async function seaDrawn(): Promise<void> {
  if (!document.querySelector(".selector-page")) return;
  for (let k = 0; k < 40 && !document.querySelector(".deep-sea[data-ready]"); k++) await new Promise((r) => setTimeout(r, 16));
}

const ThemeContext = createContext<ThemeState>({ pref: "system", theme: "light", look: null, setPref: () => {} });

export const useTheme = () => useContext(ThemeContext);

/**
 * Keeps html[data-theme] on the user's choice (lib/theme.ts). An address
 * ?theme= (the DeepSeek Harness panel) wins and is followed by the panel's
 * messages; otherwise the stored choice, following the system when that is
 * "system". Printing is always light.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [pref, setPrefState] = useState<ThemePref>("system");
  const [forced, setForced] = useState<Theme | null>(null);
  const [sys, setSys] = useState<Theme>("light");
  // Until the first effect has read the choice, THEME_INIT's attribute stands.
  const [ready, setReady] = useState(false);

  // First client render: the same values THEME_INIT used before paint.
  useEffect(() => {
    setPrefState(storedThemePref());
    setForced(addressTheme());
    setSys(systemTheme());
    setReady(true);
  }, []);

  // The Harness panel's scheme wins over a look too.
  const look: Look | null = forced ? null : lookOf(pref);
  const theme: Theme = forced ?? (look ? LOOK_SCHEME[look] : pref === "system" ? sys : (pref as Theme));

  useEffect(() => {
    if (ready) applyTheme(theme, look);
  }, [ready, theme, look]);

  // The system scheme, live.
  useEffect(() => {
    let mq: MediaQueryList;
    try {
      mq = window.matchMedia("(prefers-color-scheme: dark)");
    } catch {
      return;
    }
    const on = () => {
      const change = () => flushSync(() => setSys(mq.matches ? "dark" : "light"));
      if (storedThemePref() === "system") crossFade(change);
      else change();
    };
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Another tab changed the choice.
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      setPrefState(isThemePref(e.newValue) ? e.newValue : "system");
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  // The Harness panel switched light / dark.
  useEffect(() => {
    if (window.parent === window) return;
    const on = (e: MessageEvent) => {
      const d = e.data as { source?: string; theme?: string } | null;
      if (e.source !== window.parent || !d || d.source !== THEME_MESSAGE) return;
      if (d.theme === "light" || d.theme === "dark") setForced(d.theme);
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);

  // Paper is white: print in light, then put the theme back.
  useEffect(() => {
    let kept: { theme?: string; look?: string } | null = null;
    const mark = () => {
      const { theme, look } = document.documentElement.dataset;
      kept ??= { theme, look };
      applyTheme("light");
    };
    const after = () => {
      if (kept) applyTheme(kept.theme === "dark" ? "dark" : "light", (kept.look as Look | undefined) ?? null);
      kept = null;
    };
    window.addEventListener("beforeprint", mark);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", mark);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  const setPref = useCallback((p: ThemePref) => {
    storeThemePref(p);
    crossFade(() => {
      applyTheme(resolveTheme(p), lookOf(p));
      flushSync(() => {
        setPrefState(p);
        setForced(null);
      });
      if (lookOf(p)) return seaDrawn();
    });
  }, []);

  return <ThemeContext.Provider value={{ pref, theme, look, setPref }}>{children}</ThemeContext.Provider>;
}
