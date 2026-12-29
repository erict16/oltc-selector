"use client";

import { LanguageIcon } from "@heroicons/react/24/outline";
import { DropdownMenu } from "@/components/selector/DropdownMenu";
import { LANG_OPTIONS, type Lang } from "@/lib/i18n";

/** The languages, each in its own name. */
export function LangSwitcher({ lang, onChange, ariaLabel }: { lang: Lang; onChange: (l: Lang) => void; ariaLabel: string }) {
  return (
    <DropdownMenu align="end" menuClassName="form-menu" aria-label={ariaLabel}
      items={LANG_OPTIONS.map((o) => ({ label: o.label, checked: o.id === lang, onSelect: () => { if (o.id !== lang) onChange(o.id); } }))}
      trigger={({ open, triggerProps }) => (
        <button type="button" {...triggerProps} className="lang-btn has-label" data-open={open || undefined} aria-label={ariaLabel}>
          <LanguageIcon className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden />
          <span className="lang-short" aria-hidden>{LANG_OPTIONS.find((o) => o.id === lang)?.short}</span>
        </button>
      )} />
  );
}
