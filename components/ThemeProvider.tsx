"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import {
  addressTheme,
  applyTheme,
  isThemePref,
  resolveTheme,
  storedThemePref,
  storeThemePref,
  systemTheme,
  THEME_MESSAGE,
  THEME_STORAGE_KEY,
  type Theme,
  type ThemePref,
} from "@/lib/theme";

interface ThemeState {
  /** What the user chose: system, light or dark. */
  pref: ThemePref;
  /** What the page is drawn in. */
  theme: Theme;
  setPref: (p: ThemePref) => void;
}

const ThemeContext = createContext<ThemeState>({ pref: "system", theme: "light", setPref: () => {} });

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

  const theme: Theme = forced ?? (pref === "system" ? sys : pref);

  useEffect(() => {
    if (ready) applyTheme(theme);
  }, [ready, theme]);

  // The system scheme, live.
  useEffect(() => {
    let mq: MediaQueryList;
    try {
      mq = window.matchMedia("(prefers-color-scheme: dark)");
    } catch {
      return;
    }
    const on = () => setSys(mq.matches ? "dark" : "light");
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
    const before = () => applyTheme("light");
    const after = () => applyTheme(document.documentElement.dataset.themeKeep === "dark" ? "dark" : "light");
    const mark = () => {
      document.documentElement.dataset.themeKeep = document.documentElement.dataset.theme ?? "light";
      before();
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
    setPrefState(p);
    setForced(null);
    // Follow the choice at once, even before React draws again.
    applyTheme(resolveTheme(p));
  }, []);

  return <ThemeContext.Provider value={{ pref, theme, setPref }}>{children}</ThemeContext.Provider>;
}
