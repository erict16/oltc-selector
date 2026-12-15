"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { LangSwitcher } from "@/components/LangSwitcher";
import { APP_VERSION } from "@/lib/appVersion";
import { setAppLang, t, type Lang } from "@/lib/i18n";
import { dshGuide } from "@/lib/i18nDsh";

/** The header of every page: name, version, the
 *  other pages, the language menu. No CLI tab (2026-12-11 Eric): the CLI page
 *  hangs under MCP, which links to it. Away from `/` the name links home. */
export function TopBar({
  lang,
  current,
}: {
  lang: Lang;
  current: "home" | "mcp" | "cli" | "dsh" | "changelog" | "legal";
}) {
  /** A hairline shadow once the page or either desktop column moves under it. */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => {
      const colScrolled = [...document.querySelectorAll<HTMLElement>(".col-scroll")].some(
        (el) => el.scrollTop > 4,
      );
      setScrolled(window.scrollY > 4 || colScrolled);
    };
    on();
    window.addEventListener("scroll", on, { passive: true, capture: true });
    window.addEventListener("resize", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on, true);
      window.removeEventListener("resize", on);
    };
  }, []);

  const brand = (
    <>
      {current === "home" ? (
        <h1 className="brand-name truncate">{t(lang, "title")}</h1>
      ) : (
        <span className="brand-name truncate">{t(lang, "title")}</span>
      )}
    </>
  );

  return (
    <header className="topbar sticky top-0 z-30" data-scrolled={scrolled || undefined}>
      <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center gap-3 px-4 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          {current === "home" ? (
            brand
          ) : (
            <Link href="/" className="brand-link flex min-w-0 items-center gap-2.5">
              {brand}
            </Link>
          )}
          <Link href="/changelog/" className="topbar-version num">
            v{APP_VERSION}
          </Link>
        </div>
        <nav className="topbar-nav ml-auto" aria-label={t(lang, "title")}>
          <Link href="/plugin/" aria-current={current === "dsh" || current === "mcp" || current === "cli" ? "page" : undefined}>
            {dshGuide(lang).tab}
          </Link>
          <Link href="/changelog/" aria-current={current === "changelog" ? "page" : undefined}>
            {t(lang, "changelogTitle")}
          </Link>
        </nav>
        <div className="topbar-lang">
          <LangSwitcher
            lang={lang}
            onChange={setAppLang}
            ariaLabel={t(lang, "langAria")}
            showLabel
          />
          <ThemeSwitcher lang={lang} />
        </div>
      </div>
    </header>
  );
}
