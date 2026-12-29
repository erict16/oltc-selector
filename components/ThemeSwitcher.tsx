"use client";

import { ComputerDesktopIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { DropdownMenu } from "@/components/selector/DropdownMenu";
import { LookIcon } from "@/components/LookIcon";
import { useTheme } from "@/components/ThemeProvider";
import { t, type Lang } from "@/lib/i18n";
import { LOOKS, THEME_PREFS, type Look, type ThemePref } from "@/lib/theme";

const ICON = { system: ComputerDesktopIcon, light: SunIcon, dark: MoonIcon } as const;
const iconOf = (p: ThemePref) => {
  if (p in ICON) {
    const Icon = ICON[p as keyof typeof ICON];
    return <Icon strokeWidth={1.6} />;
  }
  return <LookIcon look={p as Look} />;
};
const LABEL = { system: "themeSystem", light: "themeLight", dark: "themeDark", ink: "lookInk", bauhaus: "lookBauhaus", gogh: "lookGogh", pixel: "lookPixel" } as const;

/** Beside the languages: follow the system, light or dark; under a rule, the four looks. */
export function ThemeSwitcher({ lang }: { lang: Lang }) {
  const { pref, setPref } = useTheme();
  const aria = t(lang, "themeAria");
  return (
    <DropdownMenu align="end" menuClassName="form-menu" aria-label={aria}
      items={THEME_PREFS.map((p) => ({
        label: t(lang, LABEL[p]), icon: iconOf(p), checked: p === pref, divider: p === LOOKS[0], onSelect: () => setPref(p),
      }))}
      trigger={({ open, triggerProps }) => (
        <button type="button" {...triggerProps} className="lang-btn theme-btn" data-open={open || undefined} aria-label={`${aria}: ${t(lang, LABEL[pref])}`} title={aria}>
          {/* The theme on screen, also when it follows the system (2026-12-13
              Eric), or the art style's own icon (2026-12-29 Eric); the menu ticks
              the choice. All are drawn and CSS keeps the one that
              html[data-theme] and html[data-look] name, so the first paint is
              already right. */}
          <SunIcon className="theme-on-light h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden />
          <MoonIcon className="theme-on-dark h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden />
          {LOOKS.map((look) => <LookIcon key={look} look={look} className={`theme-on-look theme-on-${look} h-[18px] w-[18px]`} />)}
        </button>
      )} />
  );
}
