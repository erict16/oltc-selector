"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { ACTIVITY_FROM, ACTIVITY_TO, COMMITS_PER_DAY, COMMIT_TOTAL } from "@/lib/activity";
import { APP_VERSION } from "@/lib/appVersion";
import { t, type Lang } from "@/lib/i18n";
import { dshGuide } from "@/lib/i18nDsh";
import { RELEASES, RELEASE_META, type NoteKind, type Release } from "@/lib/releaseNotes";

const KIND_KEY = {
  fix: "kindFix",
  new: "kindNew",
  imp: "kindImp",
} as const satisfies Record<NoteKind, string>;

/** Group order inside a release: what is new first. */
const KIND_ORDER: NoteKind[] = ["new", "imp", "fix"];
const DAY_MS = 86_400_000;
/** "/oltc-selector" on GitHub Pages, "" locally: files in public/ need it. */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function anchor(version: string) {
  return `v${version.replaceAll(".", "-")}`;
}

function locale(lang: Lang) {
  return lang === "zh" ? "zh-CN" : lang;
}

function utc(ymd: string) {
  const [y, m, d = 1] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** 2026-11-14 → 2026年11月14日; 2026-09 → 2026年9月. */
function dateLabel(ymd: string, lang: Lang, opts: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat(locale(lang), { ...opts, timeZone: "UTC" }).format(utc(ymd));
  } catch {
    return ymd;
  }
}

function releaseDate(rel: Release, lang: Lang) {
  const day = RELEASE_META[rel.version]?.day;
  return day
    ? dateLabel(day, lang, { year: "numeric", month: "long", day: "numeric" })
    : dateLabel(rel.date, lang, { year: "numeric", month: "long" });
}

/**
 * CLI flags in a note (--json, --flag=value) set in mono. A flag never breaks
 * inside, so each may start a line: after 「、」 the browser found no place to
 * wrap, and a run of flags (2.6.0) pushed the page wider than a phone, a
 * strip of space on the right (2026-12-14 Eric).
 */
function withCode(text: string) {
  const segments = text.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\))/);
  return segments.map((seg, si) => {
    const link = /^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/.exec(seg);
    if (link) {
      return (
        <a key={`l${si}`} href={link[2]} target="_blank" rel="noreferrer" className="log-link">
          {link[1]}
        </a>
      );
    }
    const parts = seg.split(/(--[a-z][a-z0-9-]*(?:=[^\s，。；、,;)）]+)?)/);
    return parts.map((p, i) =>
      i % 2 ? (
        <Fragment key={`${si}-${i}`}>
          <wbr />
          <code>{p}</code>
        </Fragment>
      ) : (
        <Fragment key={`${si}-${i}`}>{p}</Fragment>
      ),
    );
  });
}

/** Release notes that show the work (2026-11-17 Eric: "we update the app
 *  extremely frequently, I want to demonstrate the efforts"; "no need too
 *  wide"; Linear's was "meh"). One narrow column: the totals, every day's
 *  commits as a bar with release days marked, then a timeline of releases,
 *  each with a one-line title, and a screenshot where the look changed. */
export function ChangelogView() {
  const lang = useAppLang();
  const releases = RELEASES[lang];
  const changes = releases.reduce(
    (n, r) => n + r.groups.reduce((m, g) => m + g.items.length, 0),
    0,
  );
  const days = Math.round((utc(ACTIVITY_TO).getTime() - utc(ACTIVITY_FROM).getTime()) / DAY_MS) + 1;
  const nf = new Intl.NumberFormat(locale(lang));
  useEffect(() => {
    document.title = `${t(lang, "changelogTitle")} · ${t(lang, "title")}`;
  }, [lang]);
  const stats: [number, string][] = [
    [releases.length, t(lang, "statReleases")],
    [COMMIT_TOTAL, t(lang, "statCommits")],
    [changes, t(lang, "statChanges")],
    [days, t(lang, "statDays")],
  ];

  // Group releases into major eras (v3.x / v2.x / v1.x) with their minor lines
  // and localized month span. Only the active era unfolds its minor lines on the
  // desktop side rail, keeping visual density balanced and completely symmetric.
  const eras = useMemo(() => {
    const mf = new Intl.DateTimeFormat(locale(lang), { month: "short", timeZone: "UTC" });
    const list: {
      major: string;
      firstVersion: string;
      span: string;
      minors: { minor: string; firstVersion: string }[];
    }[] = [];
    const byMajor = new Map<string, { firstVersion: string; dates: string[]; minors: { minor: string; firstVersion: string }[]; seenMinor: Set<string> }>();
    for (const r of releases) {
      const [maj, min] = r.version.split(".");
      if (!maj || !min) continue;
      let g = byMajor.get(maj);
      if (!g) {
        g = { firstVersion: r.version, dates: [], minors: [], seenMinor: new Set() };
        byMajor.set(maj, g);
      }
      const day = RELEASE_META[r.version]?.day ?? `${r.date}-01`;
      g.dates.push(day);
      const minor = `${maj}.${min}`;
      if (!g.seenMinor.has(minor)) {
        g.seenMinor.add(minor);
        g.minors.push({ minor, firstVersion: r.version });
      }
    }
    for (const [major, g] of byMajor) {
      const firstDate = g.dates[g.dates.length - 1] ?? "2026-01-01";
      const lastDate = g.dates[0] ?? firstDate;
      const m1 = mf.format(utc(firstDate));
      const m2 = mf.format(utc(lastDate));
      list.push({
        major,
        firstVersion: g.firstVersion,
        span: m1 === m2 ? m1 : `${m1}–${m2}`,
        minors: g.minors,
      });
    }
    return list;
  }, [releases, lang]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const railLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const clickLock = useRef<{ version: string; until: number } | null>(null);
  const [activeVersion, setActiveVersion] = useState(releases[0]?.version ?? APP_VERSION);
  const [bar, setBar] = useState<{ top: number; height: number } | null>(null);

  const [activeMajor, activeMinorPart] = activeVersion.split(".");
  const activeMinor = `${activeMajor}.${activeMinorPart}`;

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (window.innerWidth < 1100) return;
      const pane = scrollRef.current;
      if (!pane) return;
      if (clickLock.current && Date.now() < clickLock.current.until) {
        setActiveVersion(clickLock.current.version);
        return;
      }
      clickLock.current = null;

      if (pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 8) {
        const last = releases[releases.length - 1];
        if (last) setActiveVersion(last.version);
        return;
      }

      const readingLine = pane.getBoundingClientRect().top + 140;
      let current = releases[0]?.version ?? APP_VERSION;
      for (const r of releases) {
        const el = document.getElementById(anchor(r.version));
        if (!el) continue;
        if (el.getBoundingClientRect().top <= readingLine) current = r.version;
        else break;
      }
      setActiveVersion(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    const pane = scrollRef.current;
    pane?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      pane?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [releases]);

  useEffect(() => {
    const link = railLinkRefs.current[activeMinor];
    if (link) setBar({ top: link.offsetTop, height: link.offsetHeight });
  }, [activeMinor, eras]);

  const jumpVersion = (e: MouseEvent<HTMLAnchorElement>, version: string) => {
    e.preventDefault();
    const el = document.getElementById(anchor(version));
    const pane = scrollRef.current;
    if (!el || !pane) return;
    clickLock.current = { version, until: Date.now() + 700 };
    setActiveVersion(version);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = el.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - 28;
    pane.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="page doc-page flex w-full min-w-0 flex-1 flex-col">
      <TopBar lang={lang} current="changelog" />

      <div ref={scrollRef} className="doc-scroll">
      <div className="log-shell">
        <nav className="log-rail" aria-label={t(lang, "changelogTitle")}>
          {eras.map((era) => {
            const isOpen = era.major === activeMajor;
            return (
              <div key={era.major} className={`log-era${isOpen ? " is-open" : ""}`}>
                <a
                  href={`#${anchor(era.firstVersion)}`}
                  className="log-era-head"
                  aria-current={isOpen ? "true" : undefined}
                  onClick={(e) => jumpVersion(e, era.firstVersion)}
                >
                  <span className="log-era-ver num">v{era.major}.x</span>
                  <span className="log-era-span">{era.span}</span>
                </a>
                <div className="log-era-body">
                  <ol>
                    {isOpen && bar ? (
                      <span
                        className="log-rail-bar"
                        style={{ transform: `translateY(${bar.top}px)`, height: `${bar.height}px` }}
                        aria-hidden
                      />
                    ) : null}
                    {era.minors.map((m) => {
                      const isCur = m.minor === activeMinor;
                      return (
                        <li key={m.minor}>
                          <a
                            ref={(el) => {
                              railLinkRefs.current[m.minor] = el;
                            }}
                            href={`#${anchor(m.firstVersion)}`}
                            className="num"
                            aria-current={isCur ? "true" : undefined}
                            onClick={(e) => jumpVersion(e, m.firstVersion)}
                          >
                            {isCur ? `v${activeVersion}` : `v${m.minor}`}
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            );
          })}
        </nav>

        <div lang={lang} className="log mx-auto w-full">
          <header className="log-hero">
            <h1 className="log-title">{t(lang, "changelogTitle")}</h1>
            <p className="log-stats">
              {stats.map(([n, label]) => (
                <span key={label}>
                  <b>{nf.format(n)}</b> {label}
                </span>
              ))}
            </p>
            <Activity lang={lang} releases={releases} />
          </header>

          <ol className="log-list">
            {releases.map((rel) => (
              <ReleaseEntry key={rel.version} rel={rel} lang={lang} />
            ))}
          </ol>

          <p className="log-born">{t(lang, "changelogBorn")}</p>
        </div>
      </div>

      <footer className="page-foot">
        <nav aria-label={t(lang, "title")}>
          <Link href="/">{t(lang, "title")}</Link>
          <Link href="/plugin/" className="foot-dup">
            {dshGuide(lang).tab}
          </Link>
          <Link href="/terms/">{t(lang, "navTerms")}</Link>
          <Link href="/privacy/">{t(lang, "navPrivacy")}</Link>
        </nav>
      </footer>
      </div>
    </div>
  );
}

type Day = { ymd: string; count: number; total: number; rels: Release[] };

/** The work, day by day (2026-11-17 Eric: "make this the highlight, be
 *  creative"). Bars grow in on load, darker on busier days; a line climbs
 *  to the running total of commits; every release day has a marker, the
 *  major versions named. Hover or tap a day for its card;
 *  click a release day to jump to its notes. */
function Activity({ lang, releases }: { lang: Lang; releases: Release[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const start = utc(ACTIVITY_FROM).getTime();
  const n = Math.round((utc(ACTIVITY_TO).getTime() - start) / DAY_MS) + 1;
  const max = Math.max(...Object.values(COMMITS_PER_DAY));

  const byDay = new Map<string, Release[]>();
  for (const r of releases) {
    const day = RELEASE_META[r.version]?.day;
    if (day) byDay.set(day, [...(byDay.get(day) ?? []), r]);
  }
  let run = 0;
  const days: Day[] = Array.from({ length: n }, (_, i) => {
    const ymd = new Date(start + i * DAY_MS).toISOString().slice(0, 10);
    const count = COMMITS_PER_DAY[ymd] ?? 0;
    run += count;
    return { ymd, count, total: run, rels: byDay.get(ymd) ?? [] };
  });
  const total = run;

  // Running total as a line over the bars, 0..1000 wide, 100 tall.
  const x = (i: number) => ((i + 0.5) / n) * 1000;
  const y = (v: number) => 100 - (v / total) * 92;
  const line = days.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.total).toFixed(1)}`).join("");
  const area = `${line}L${x(n - 1).toFixed(1)},100L${x(0).toFixed(1)},100Z`;

  const months = days.map((d, i) => ({ ...d, i })).filter((d) => d.ymd.endsWith("-01"));
  const named = (r: Release) => r.version.endsWith(".0.0");
  const commits = t(lang, "statCommits");
  const h = hover == null ? null : days[hover];
  const jump = (d: Day) => {
    const r = d.rels[d.rels.length - 1];
    if (r) document.getElementById(anchor(r.version))?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <figure className="pulse" aria-label={t(lang, "activityAria")}>
      <div className="pulse-chart" onMouseLeave={() => setHover(null)}>
        <svg className="pulse-line" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="pulse-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0284c7" stopOpacity="0.16" />
              <stop offset="1" stopColor="#0284c7" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#pulse-fill)" className="pulse-area" />
          <path d={line} pathLength={1} className="pulse-path" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="pulse-bars">
          {days.map((d, i) => (
            <span
              key={d.ymd}
              className={`pulse-day${d.count ? "" : " is-zero"}${d.rels.length ? " is-rel" : ""}${hover === i ? " is-on" : ""}`}
              style={{ "--i": i, "--k": d.count / max } as CSSProperties}
              onMouseEnter={() => setHover(i)}
              onClick={() => (d.rels.length ? jump(d) : setHover(i))}
            >
              <i style={{ height: d.count ? `${Math.max(6, Math.sqrt(d.count / max) * 78)}%` : undefined }} />
            </span>
          ))}
        </div>

        {days.map((d, i) =>
          d.rels.length ? (
            <span
              key={`f-${d.ymd}`}
              className="pulse-flag"
              style={{ left: `${((i + 0.5) / n) * 100}%` } as CSSProperties}
              aria-hidden
            >
              {d.rels.some(named) ? (
                <b>v{d.rels.find(named)!.version.replace(/\.0$/, "")}</b>
              ) : null}
            </span>
          ) : null,
        )}

        {h ? (
          <div
            className="pulse-tip"
            style={{ left: `clamp(6rem, ${((hover! + 0.5) / n) * 100}%, calc(100% - 6rem))` }}
            role="status"
          >
            <p className="pulse-tip-date">{dateLabel(h.ymd, lang, { month: "long", day: "numeric" })}</p>
            <p className="pulse-tip-n">
              <strong>{h.count}</strong> {commits}
            </p>
            {h.rels.map((r) => (
              <p key={r.version} className="pulse-tip-rel">
                <code>v{r.version}</code> {r.title}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      <div className="pulse-months" aria-hidden>
        {months.map((m) => (
          <span key={m.ymd} style={{ left: `${(m.i / n) * 100}%` }}>
            {dateLabel(m.ymd, lang, { month: "short" })}
          </span>
        ))}
      </div>

    </figure>
  );
}

/** Highlight a short lead-in hook before `：` (zh) or ` — ` (Latin) for fast scanning. */
function renderNoteLine(line: string) {
  const zhAt = line.indexOf("：");
  if (zhAt > 0 && zhAt <= 14) {
    return (
      <>
        <strong className="log-lead">{line.slice(0, zhAt + 1)}</strong>
        {withCode(line.slice(zhAt + 1))}
      </>
    );
  }
  const dashAt = line.indexOf(" — ");
  if (dashAt > 0 && dashAt <= 38) {
    return (
      <>
        <strong className="log-lead">{line.slice(0, dashAt)}</strong>
        {" — "}
        {withCode(line.slice(dashAt + 3))}
      </>
    );
  }
  return withCode(line);
}

function ReleaseEntry({ rel, lang }: { rel: Release; lang: Lang }) {
  const groups = KIND_ORDER.flatMap((k) => rel.groups.filter((g) => g.kind === k));
  const id = anchor(rel.version);
  const meta = RELEASE_META[rel.version];
  const image = meta?.image ? `${BASE}${meta.image}` : undefined;
  const current = rel.version === APP_VERSION;
  return (
    <li id={id} className={["log-rel", image && "is-big", current && "is-now"].filter(Boolean).join(" ")}>
      <p className="log-meta">
        <a href={`#${id}`} className="log-ver">
          v{rel.version}
        </a>
        <span>{releaseDate(rel, lang)}</span>
        {current ? <span className="log-now">{t(lang, "changelogNow")}</span> : null}
      </p>
      <h2 className="log-rel-title">{rel.title}</h2>
      {image ? (
        <figure className="log-shot">
          <a href={image} target="_blank" rel="noreferrer">
            <img src={image} alt={`v${rel.version} · ${rel.title}`} width={meta?.size?.[0] ?? 1600} height={meta?.size?.[1] ?? 1000} loading="lazy" decoding="async" />
          </a>
        </figure>
      ) : null}
      <div className="log-notes">
        {groups.map((g) => (
          <section key={g.kind}>
            <h3 className={`log-kind log-kind-${g.kind}`}>{t(lang, KIND_KEY[g.kind])}</h3>
            <ul>
              {g.items.map((line) => (
                <li key={line}>{renderNoteLine(line)}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </li>
  );
}
