"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { LangSwitcher } from "@/components/LangSwitcher";
import { APP_VERSION } from "@/lib/appVersion";
import { setAppLang, t, type Lang } from "@/lib/i18n";
import { EMBED, usePanelAddress } from "@/lib/embed";
import { dshGuide } from "@/lib/i18nDsh";

/** The header of every page: name, version, the
 *  other pages, the language menu. No CLI tab (2026-12-11 Eric): the CLI page
 *  hangs under MCP, which links to it. Away from `/` the name links home. */
export function TopBar({
  lang,
  current,
  onReset,
}: {
  lang: Lang;
  current: "home" | "mcp" | "cli" | "dsh" | "changelog" | "legal";
  onReset?: () => void;
}) {
  /** A hairline shadow once the page or either desktop column moves under it.
   *  Toggled straight on the header node in a coalesced frame so scrolling
   *  never triggers React re-renders or per-event DOM queries on phones. */
  const headerRef = useRef<HTMLElement | null>(null);
  const address = usePanelAddress();
  useEffect(() => {
    let frame = 0;
    let was = false;
    const apply = () => {
      frame = 0;
      const header = headerRef.current;
      if (!header) return;
      let next = window.scrollY > 4;
      if (!next && window.innerWidth >= 1024) {
        const panes = document.querySelectorAll<HTMLElement>(".col-scroll, .doc-scroll");
        for (let i = 0; i < panes.length; i++) {
          if (panes[i]!.scrollTop > 4) {
            next = true;
            break;
          }
        }
      }
      if (next !== was) {
        was = next;
        header.toggleAttribute("data-scrolled", next);
      }
    };
    const on = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest(".ui-dmc__list")) return;
      if (frame) return;
      frame = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", on, { passive: true, capture: true });
    window.addEventListener("resize", on, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", on, true);
      window.removeEventListener("resize", on);
    };
  }, []);

  /** Match the selector home page's quiet fading scrollbar on document pages
   *  (/plugin/, /changelog/, /terms/, /privacy/). Scroll lives on .doc-page
   *  (not the root html viewport) so Chromium renders the exact same 9px pill
   *  and --pane-thumb fade-out as .selector-page .col-scroll. */
  useEffect(() => {
    if (current === "home") return;
    const el = document.querySelector<HTMLElement>(".doc-scroll");
    if (!el) return;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleHide = () => {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        delete el.dataset.scrolling;
      }, 700);
    };
    const onScroll = () => {
      if (window.innerWidth < 1024) return;
      if (el.scrollHeight <= el.clientHeight) return;
      if (el.dataset.scrolling !== "hover") el.dataset.scrolling = "1";
      scheduleHide();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || window.innerWidth < 1024) return;
      if (el.scrollHeight <= el.clientHeight) return;
      const rect = el.getBoundingClientRect();
      if (e.clientX >= rect.right - 14) {
        if (hideTimer) clearTimeout(hideTimer);
        el.dataset.scrolling = "hover";
        return;
      }
      // As the selector's panes: a mouse move alone does not show the bar.
      if (el.dataset.scrolling === "hover") {
        el.dataset.scrolling = "1";
        scheduleHide();
      }
    };
    const onLeave = () => {
      if (!el.dataset.scrolling) return;
      if (el.dataset.scrolling === "hover") el.dataset.scrolling = "1";
      scheduleHide();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      if (hideTimer) clearTimeout(hideTimer);
      delete el.dataset.scrolling;
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [current]);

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
    <header ref={headerRef} className="topbar sticky top-0 z-30">
      <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center gap-3 px-4 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          {current === "home" ? (
            onReset ? (
              <button
                type="button"
                onClick={onReset}
                className="brand-reset flex min-w-0 items-center"
              >
                {brand}
              </button>
            ) : (
              brand
            )
          ) : (
            <Link href={`/${address}`} className="brand-link flex min-w-0 items-center gap-2.5">
              {brand}
            </Link>
          )}
          {EMBED ? <span className="topbar-version num">v{APP_VERSION}</span> : (
            <Link href="/changelog/" className="topbar-version num">
              v{APP_VERSION}
            </Link>
          )}
        </div>
        {/* The panel's copy leaves these two pages out (scripts/pack-dsh.ts). */}
        {EMBED ? null : <nav className="topbar-nav ml-auto" aria-label={t(lang, "title")}>
          <Link href="/plugin/" aria-current={current === "dsh" || current === "mcp" || current === "cli" ? "page" : undefined}>
            {dshGuide(lang).tab}
          </Link>
          <Link href="/changelog/" aria-current={current === "changelog" ? "page" : undefined}>
            {t(lang, "changelogTitle")}
          </Link>
        </nav>}
        <div className="topbar-lang">
          <LangSwitcher
            lang={lang}
            onChange={setAppLang}
            ariaLabel={t(lang, "langAria")}
          />
          <ThemeSwitcher lang={lang} />
        </div>
      </div>
    </header>
  );
}
