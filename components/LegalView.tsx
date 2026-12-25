"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import {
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

/** Terms and Privacy (2026-12-21 Eric: 说人话…页面做好看 wow 一点). The
 *  title and a one-line lead, three points in plain words, then the full
 *  text. On a wide screen the contents stay beside it and mark the section
 *  being read. The two pages switch from the tabs above the title. */
export function LegalView({ page }: { page: "terms" | "privacy" }) {
  const lang = useAppLang();
  const doc = (page === "terms" ? TERMS : PRIVACY)[lang];
  const ui = LEGAL_UI[lang];
  const [active, setActive] = useState(0);
  const secRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const root = window.innerWidth >= 1024 ? document.querySelector<HTMLElement>(".doc-scroll") : null;
    const els = secRefs.current.filter((e): e is HTMLLIElement => !!e);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.isIntersecting);
        const first = els.findIndex((el) => seen.get(el));
        if (first >= 0) setActive(first);
      },
      { root, rootMargin: "-20% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [page, lang]);

  useEffect(() => {
    document.title = `${doc.title} · ${t(lang, "title")}`;
  }, [lang, doc.title]);

  const embed = process.env.NEXT_PUBLIC_EMBED === "1";

  return (
    <div className="page doc-page flex w-full min-w-0 flex-1 flex-col">
      {embed ? null : <TopBar lang={lang} current="legal" />}

      <div className="doc-scroll">
        <div lang={lang} className="legal mx-auto w-full">
          <header className="legal-hero">
            <nav className="legal-tabs" aria-label={doc.title}>
              <Link href="/terms/" aria-current={page === "terms" ? "page" : undefined}>
                {t(lang, "navTerms")}
              </Link>
              <Link href="/privacy/" aria-current={page === "privacy" ? "page" : undefined}>
                {t(lang, "navPrivacy")}
              </Link>
            </nav>
            <h1 className="legal-title">{doc.title}</h1>
            <p className="legal-lead">{doc.lead}</p>
            <p className="legal-date">{updated(lang)}</p>
          </header>

          <section className="legal-short" aria-label={ui.short}>
            <h2 className="legal-caption">{ui.short}</h2>
            <ul>
              {doc.summary.map((s) => {
                const Icon = ICONS[s.icon];
                return (
                  <li key={s.icon}>
                    <Icon className="legal-short-icon" aria-hidden />
                    <span>{s.text}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="legal-body">
            <nav className="legal-toc" aria-label={ui.contents}>
              <p className="legal-caption">{ui.contents}</p>
              <ol>
                {doc.sections.map((s, i) => (
                  <li key={s.h}>
                    <a href={`#s${i + 1}`} aria-current={active === i ? "true" : undefined}>
                      <span className="num">{String(i + 1).padStart(2, "0")}</span>
                      {s.h}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <ol className="legal-list">
              {doc.sections.map((s, i) => (
                <li
                  key={s.h}
                  id={`s${i + 1}`}
                  ref={(el) => {
                    secRefs.current[i] = el;
                  }}
                  className="legal-sec"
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
                      {LEGAL_MAIL}
                    </a>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <footer className="page-foot">
          <nav aria-label={t(lang, "title")}>
            <Link href="/">{t(lang, "title")}</Link>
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
