"use client";

import { useEffect, type ReactNode, type RefObject } from "react";

/** 2026-12-11 Eric: the MCP and plugin pages read like a product landing
 *  ("landing 炫技的感觉，但是不 overwhelming"): the hero and its showcase come
 *  in on load (CSS only, so the static page never flashes), and each step
 *  rises in as it scrolls into view. Reduced motion: no movement at all. */
export function LandHero({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <header className="land-hero">
      <h1 className="cli-title land-title">{title}</h1>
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

/** A bar for the demo answer: how much of the switch's rating the duty uses. */
export function Meter({ label, value, max, unit }: { label: string; value: number; max: number; unit: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <li className="demo-meter" style={{ ["--p" as string]: `${pct}%` }}>
      <span className="demo-meter-k">{label}</span>
      <span className="demo-meter-v">
        <b>{value}</b> / {max} {unit}
      </span>
      <span className="demo-meter-pct">{pct}%</span>
      <i className="demo-meter-bar" aria-hidden />
    </li>
  );
}
