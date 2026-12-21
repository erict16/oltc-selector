"use client";

import { useEffect, type ReactNode, type RefObject } from "react";
import type { Lang } from "@/lib/i18n";

/** 2026-12-11 Eric: the MCP and plugin pages read like a product landing
 *  ("landing 炫技的感觉，但是不 overwhelming"): the hero and its showcase come
 *  in on load (CSS only, so the static page never flashes), and each step
 *  rises in as it scrolls into view. Reduced motion: no movement at all. */
/** Words, and each CJK character on its own: the pieces a line comes in by. */
export function streamTokens(text: string): string[] {
  return text.match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+|\s+/g) ?? [];
}

/** The text drawn piece by piece for the entrance, read once as a whole. */
export function Streamed({ text, step, start = 0, cls }: { text: string; step: number; start?: number; cls: string }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {streamTokens(text).map((tok, i) =>
          /^\s+$/.test(tok) ? (
            tok
          ) : (
            <span key={i} className={cls} style={{ animationDelay: `${start + step * n++}ms` }}>
              {tok}
            </span>
          ),
        )}
      </span>
    </>
  );
}

export function LandHero({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <header className="land-hero">
      {/* The title rises piece by piece out of a blur (2026-12-21 Eric: 进这个
          网页要有 wow 的感觉). */}
      <h1 className="cli-title land-title">
        <Streamed text={title} step={55} start={120} cls="land-title-tok" />
      </h1>
      <p className="cli-lead land-lead">{lead}</p>
      {children ? <div className="land-cta">{children}</div> : null}
    </header>
  );
}

const TARGETS = ".cli-step, .cli-sec, .land-more, .cli-end";

/** Steps and sections below the fold rise in once when they come into view.
 *  What is already on screen at load is left alone. */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const below = [...el.querySelectorAll<HTMLElement>(TARGETS)].filter(
      (n) => n.getBoundingClientRect().top > window.innerHeight * 0.92,
    );
    for (const n of below) n.classList.add("rv");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    for (const n of below) io.observe(n);
    return () => io.disconnect();
  }, [root]);
}

/** One of three quiet facts under the steps, side by side on a wide screen. */
export function LandFact({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <li className="land-fact">
      <span className="land-fact-icon" aria-hidden>
        {icon}
      </span>
      <p className="land-fact-t">{title}</p>
      <p className="land-fact-b">{body}</p>
    </li>
  );
}

/** Edge cases it also sizes (2026-12-12 Eric: a small section of its own,
 *  "…也能选，一笔带过"). Real CLI runs, `npm run oltc --` with, in order:
 *  `--kind auto --tap junction --hv 220 --mv 115 --mva 180 --pm 8 --step-pct 1.25 --earth-um 252`;
 *  `--mva 8 --kv 35 --tap neutral --reg linear --positions 7 --mount reactor`;
 *  `--line "2.5MVA 10±4x2.5%/0.4kV Dyn11" --tap line --mount dry`;
 *  `--line "16MVA 35±3x2.5%/10.5kV Dyn11" --tap line --winding delta`.
 *  Re-run them when the engine changes a type. Chinese shows the domestic
 *  name, other languages the export one, as on the selector page. Shown on
 *  the MCP and the plugin pages (2026-12-13 Eric). */
const EDGE_TYPES: { domestic: string; export: string }[] = [
  { domestic: "3xVCMI-600/252D-10193W", export: "3xCM2I-600/252D-10193W" },
  { domestic: "HWDKIII-1500/40.5-7", export: "HWDKIII-1500/40.5-7" },
  { domestic: "CVTIII-160D/12-0909", export: "CVTIII-160D/12-0909" },
  { domestic: "VCV-GIII-350D/40.5-10071W", export: "CV2III-350D/40.5-10071W" },
];

/** The family code at the front of a type (3xVCMI-… → VCM, VCV-GIII-… → VCV-G). */
function familyOf(type: string): string {
  return /^(?:\d+x)?(.+?)I{1,3}-/.exec(type)?.[1] ?? "";
}

/** 特殊工况也能选: small cards, case above, type below, the family code as a faint mark. */
export function LandEdges({ id, title, names, lang }: { id: string; title: string; names: string[]; lang: Lang }) {
  return (
    <section className="cli-sec land-sec" aria-labelledby={id}>
      <h2 id={id} className="cli-sec-h">
        {title}
      </h2>
      <dl className="land-edges">
        {names.map((name, i) => {
          const type = EDGE_TYPES[i];
          if (!type) return null;
          const shown = lang === "zh" ? type.domestic : type.export;
          return (
            <div key={name}>
              <dt>{name}</dt>
              <dd translate="no">{shown}</dd>
              <span className="land-edge-mark" aria-hidden translate="no">
                {familyOf(shown)}
              </span>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
