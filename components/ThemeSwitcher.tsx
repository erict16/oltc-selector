"use client";

import { useEffect, useId, useRef, useState, type ComponentType, type SVGProps } from "react";
import { CheckIcon, ComputerDesktopIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";

import { useTheme } from "@/components/ThemeProvider";
import { t, type Lang } from "@/lib/i18n";
import { THEME_PREFS, type ThemePref } from "@/lib/theme";

const ICON: Record<ThemePref, ComponentType<SVGProps<SVGSVGElement>>> = {
  system: ComputerDesktopIcon,
  light: SunIcon,
  dark: MoonIcon,
};
const LABEL = { system: "themeSystem", light: "themeLight", dark: "themeDark" } as const;

/** Icon button beside the language menu: follow the system, light or dark. */
export function ThemeSwitcher({ lang }: { lang: Lang }) {
  const { pref, setPref } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const aria = t(lang, "themeAria");

  const focusItem = (i: number) => {
    const n = THEME_PREFS.length;
    itemRefs.current[((i % n) + n) % n]?.focus({ preventScroll: true });
  };
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) btnRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    focusItem(Math.max(0, THEME_PREFS.indexOf(pref)));
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onMenuKey = (e: React.KeyboardEvent) => {
    const i = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem(i + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem(i - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItem(THEME_PREFS.length - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="lang-switch theme-switch">
      <button
        ref={btnRef}
        type="button"
        className="lang-btn theme-btn"
        aria-label={`${aria}: ${t(lang, LABEL[pref])}`}
        title={aria}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        data-open={open || undefined}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {/* The theme on screen, also when it follows the system (2026-12-13
            Eric); the menu ticks the choice. Both are drawn and CSS keeps the
            one html[data-theme] names, so the first paint is already right. */}
        <SunIcon className="theme-on-light h-5 w-5" strokeWidth={1.6} aria-hidden />
        <MoonIcon className="theme-on-dark h-5 w-5" strokeWidth={1.6} aria-hidden />
      </button>
      {open ? (
        <div id={menuId} role="menu" aria-label={aria} className="lang-menu theme-menu" onKeyDown={onMenuKey}>
          {THEME_PREFS.map((p, i) => {
            const on = p === pref;
            const Icon = ICON[p];
            return (
              <button
                key={p}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                tabIndex={-1}
                className="lang-item"
                onClick={() => {
                  if (!on) setPref(p);
                  close(true);
                }}
              >
                <Icon className="theme-item-icon" strokeWidth={1.6} aria-hidden />
                <span className="min-w-0 flex-1 truncate">{t(lang, LABEL[p])}</span>
                {on ? <CheckIcon className="lang-tick" strokeWidth={2.2} aria-hidden /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
