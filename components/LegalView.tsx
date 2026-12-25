"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType, type MouseEvent, type SVGProps } from "react";
import {
  ArrowRightIcon,
  ChartBarIcon,
  ClipboardDocumentCheckIcon,
  ComputerDesktopIcon,
  EnvelopeIcon,
  NoSymbolIcon,
  ScaleIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { t, type Lang } from "@/lib/i18n";
import { dshGuide } from "@/lib/i18nDsh";
import {
  LEGAL_MAIL,
  LEGAL_UI,
  LEGAL_UPDATED,
  LEGAL_UPDATED_LABEL,
  PRIVACY,
  TERMS,
  type LegalIcon,
} from "@/lib/legalText";

const ICONS: Record<LegalIcon, ComponentType<SVGProps<SVGSVGElement>>> = {
  person: UserIcon,
  check: ClipboardDocumentCheckIcon,
  scale: ScaleIcon,
  noAds: NoSymbolIcon,
  local: ComputerDesktopIcon,
  chart: ChartBarIcon,
};

/** Flags and environment settings in the text set in mono. */
function withCode(text: string) {
  const parts = text.split(/(--[a-z][a-z0-9-]*|[A-Z][A-Z0-9_]{3,}=\d)/);
  return parts.map((p, i) => (i % 2 ? <code key={i}>{p}</code> : p));
}

function updated(lang: Lang) {
  let day = LEGAL_UPDATED;
  try {
    day = new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : lang, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${LEGAL_UPDATED}T00:00:00Z`));
  } catch {}
  return `${LEGAL_UPDATED_LABEL[lang]} ${day}`;
}

/** Terms and Privacy (2026-12-21 / 2026-12-25 Eric). Clean editorial layout:
 *  segmented page switch with date pill, elevated 3-card summary grid with
 *  icon badges, sticky contents with sliding indicator and exact bottom-aware
 *  scroll-spy, reading progress hairline, and cross-link footer card. */
export function LegalView({ page }: { page: "terms" | "privacy" }) {
  const lang = useAppLang();
  const doc = (page === "terms" ? TERMS : PRIVACY)[lang];
  const otherPage = page === "terms" ? "privacy" : "terms";
  const otherDoc = (otherPage === "terms" ? TERMS : PRIVACY)[lang];
  const ui = LEGAL_UI[lang];
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [indicator, setIndicator] = useState<{ top: number; height: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const secRefs = useRef<(HTMLLIElement | null)[]>([]);
  const tocLinkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const clickLock = useRef<{ idx: number; until: number } | null>(null);

  useEffect(() => {
    setActive(0);
    setProgress(0);
    clickLock.current = null;
    const scroller = window.innerWidth >= 1024 ? scrollRef.current : null;
    if (scroller) scroller.scrollTop = 0;
  }, [page]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const els = secRefs.current.filter((e): e is HTMLLIElement => !!e);
      if (!els.length) return;
      const isPane = window.innerWidth >= 1024 && !!scrollRef.current;
      const pane = isPane ? scrollRef.current! : null;
      const scrollTop = pane ? pane.scrollTop : window.scrollY;
      const clientH = pane ? pane.clientHeight : window.innerHeight;
      const scrollH = pane ? pane.scrollHeight : document.documentElement.scrollHeight;
      const maxScroll = Math.max(1, scrollH - clientH);
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));

      if (clickLock.current && Date.now() < clickLock.current.until) {
        setActive(clickLock.current.idx);
        return;
      }
      clickLock.current = null;

      // Near the bottom of the document: short trailing sections never reach
      // the top reading line, so highlight the final section cleanly.
      if (scrollTop + clientH >= scrollH - 8) {
        setActive(els.length - 1);
        return;
      }

      const rootTop = pane ? pane.getBoundingClientRect().top : 0;
      const readingLine = rootTop + (pane ? 120 : 150);
      let current = 0;
      for (let i = 0; i < els.length; i++) {
        if (els[i]!.getBoundingClientRect().top <= readingLine) current = i;
        else break;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    const pane = scrollRef.current;
    pane?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      pane?.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [page, lang]);

  useEffect(() => {
    const link = tocLinkRefs.current[active];
    if (!link) return;
    setIndicator({ top: link.offsetTop, height: link.offsetHeight });
  }, [active, page, lang]);

  const jumpTo = (e: MouseEvent<HTMLAnchorElement>, idx: number) => {
    e.preventDefault();
    const el = secRefs.current[idx];
    if (!el) return;
    clickLock.current = { idx, until: Date.now() + 700 };
    setActive(idx);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    const isPane = window.innerWidth >= 1024 && !!scrollRef.current;
    if (isPane && scrollRef.current) {
      const pane = scrollRef.current;
      const top = el.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - 24;
      pane.scrollTo({ top: Math.max(0, top), behavior });
    } else {
      el.scrollIntoView({ behavior, block: "start" });
    }
  };

  useEffect(() => {
    document.title = `${doc.title} · ${t(lang, "title")}`;
  }, [lang, doc.title]);

  const embed = process.env.NEXT_PUBLIC_EMBED === "1";

  return (
    <div className="page doc-page flex w-full min-w-0 flex-1 flex-col">
      {embed ? null : <TopBar lang={lang} current="legal" />}
      <div className="legal-progress" aria-hidden>
        <div
          className="legal-progress-fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <div ref={scrollRef} className="doc-scroll">
        <div key={page} lang={lang} className="legal mx-auto w-full">
          <header className="legal-hero">
            <span className="legal-date">{updated(lang)}</span>
            <h1 className="legal-title">{doc.title}</h1>
            <p className="legal-lead">{doc.lead}</p>
          </header>

          <section className="legal-short" aria-label={ui.short}>
            <h2 className="legal-caption">{ui.short}</h2>
            <ul>
              {doc.summary.map((s, idx) => {
                const Icon = ICONS[s.icon];
                return (
                  <li key={s.icon}>
                    <div className="legal-short-top">
                      <span className="legal-short-badge">
                        <Icon className="legal-short-icon" aria-hidden />
                      </span>
                      <span className="legal-short-idx num">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p>{s.text}</p>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="legal-body">
            <nav className="legal-toc" aria-label={ui.contents}>
              <div className="legal-toc-head">
                <p className="legal-caption">{ui.contents}</p>
                <span className="legal-toc-count num">
                  {String(active + 1).padStart(2, "0")} / {String(doc.sections.length).padStart(2, "0")}
                </span>
              </div>
              <ol>
                {indicator ? (
                  <span
                    className="legal-toc-bar"
                    style={{
                      transform: `translateY(${indicator.top}px)`,
                      height: `${indicator.height}px`,
                    }}
                    aria-hidden
                  />
                ) : null}
                {doc.sections.map((s, i) => (
                  <li key={s.h}>
                    <a
                      ref={(el) => {
                        tocLinkRefs.current[i] = el;
                      }}
                      href={`#s${i + 1}`}
                      aria-current={active === i ? "true" : undefined}
                      onClick={(e) => jumpTo(e, i)}
                    >
                      <span className="num">{String(i + 1).padStart(2, "0")}</span>
                      <span>{s.h}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="legal-main">
              <ol className="legal-list">
                {doc.sections.map((s, i) => (
                  <li
                    key={s.h}
                    id={`s${i + 1}`}
                    ref={(el) => {
                      secRefs.current[i] = el;
                    }}
                    className={`legal-sec${active === i ? " is-active" : ""}`}
                  >
                    <h2>
                      <span className="legal-num num">{String(i + 1).padStart(2, "0")}</span>
                      {s.h}
                    </h2>
                    {s.p.map((para, j) => (
                      <p key={j}>{withCode(para)}</p>
                    ))}
                    {s.mail ? (
                      <a className="legal-mail" href={`mailto:${LEGAL_MAIL}`}>
                        <EnvelopeIcon className="h-4 w-4" aria-hidden />
                        <span>{LEGAL_MAIL}</span>
                      </a>
                    ) : null}
                  </li>
                ))}
              </ol>

              <Link href={`/${otherPage}/`} className="legal-next">
                <div className="legal-next-copy">
                  <span className="legal-next-title">{otherDoc.title}</span>
                  <span className="legal-next-lead">{otherDoc.lead}</span>
                </div>
                <ArrowRightIcon className="legal-next-arrow" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        <footer className="page-foot">
          <nav aria-label={t(lang, "title")}>
            <Link href="/">{t(lang, "title")}</Link>
            <Link href={`/${otherPage}/`}>
              {t(lang, otherPage === "terms" ? "navTerms" : "navPrivacy")}
            </Link>
            {embed ? null : (
              <>
                <Link href="/plugin/" className="foot-dup">
                  {dshGuide(lang).tab}
                </Link>
                <Link href="/changelog/" className="foot-dup">
                  {t(lang, "changelogTitle")}
                </Link>
              </>
            )}
          </nav>
        </footer>
      </div>
    </div>
  );
}
