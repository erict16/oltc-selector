"use client";

import { WavesIcon, MonitorIcon, MoonIcon, ShellIcon, SunIcon } from "@/components/icons";
import { DropdownMenu } from "@/components/selector/DropdownMenu";
import { useTheme } from "@/components/ThemeProvider";
import { t, type Lang } from "@/lib/i18n";
import { LOOKS, THEME_PREFS } from "@/lib/theme";

const ICON = { system: MonitorIcon, light: SunIcon, dark: MoonIcon, "pixel-light": ShellIcon, pixel: WavesIcon } as const;
const LABEL = { system: "themeSystem", light: "themeLight", dark: "themeDark", "pixel-light": "lookPixelLight", pixel: "lookPixel" } as const;

/** Beside the languages: follow the system, light or dark; under a rule, the two seas. */
export function ThemeSwitcher({ lang }: { lang: Lang }) {
  const { pref, setPref } = useTheme();
  const aria = t(lang, "themeAria");
  return (
    <DropdownMenu align="end" menuClassName="form-menu" aria-label={aria}
      items={THEME_PREFS.map((p) => {
        const Icon = ICON[p];
        return { label: t(lang, LABEL[p]), icon: <Icon />, checked: p === pref, divider: p === LOOKS[0], onSelect: () => setPref(p) };
      })}
      trigger={({ open, triggerProps }) => (
        <button type="button" {...triggerProps} className="lang-btn theme-btn" data-open={open || undefined} aria-label={`${aria}: ${t(lang, LABEL[pref])}`} title={aria}>
          {/* The theme on screen, also when it follows the system (2026-12-13
              Eric), or the sea's own icon (2026-12-29 Eric); the menu ticks
              the choice. All are drawn and CSS keeps the one that
              html[data-theme] and html[data-look] name, so the first paint is
              already right. */}
          <SunIcon className="theme-on-light h-[18px] w-[18px]" aria-hidden />
          <MoonIcon className="theme-on-dark h-[18px] w-[18px]" aria-hidden />
          {LOOKS.map((look) => {
            const Icon = ICON[look];
            return <Icon key={look} className={`theme-on-look theme-on-${look} h-[18px] w-[18px]`} aria-hidden />;
          })}
        </button>
      )} />
  );
}
