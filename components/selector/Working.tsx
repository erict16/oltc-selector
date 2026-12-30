"use client";

import { memo, useEffect, useId, useRef, useState, type ComponentType } from "react";
import { ChevronDownIcon, VariableIcon } from "@/components/icons";
import type { Lang } from "@/lib/i18n";
import { WORKING_WORDS } from "@/lib/i18nWorking";
import type { FormulaStep } from "@/lib/working";
import { cx } from "./fields";

type Body = ComponentType<{ lang: Lang; steps: FormulaStep[] }>;
let body: Body | null = null;
const loadBody = (): Promise<Body> =>
  body ? Promise.resolve(body) : import("./WorkingBody").then((m) => (body = memo(m.default)));

const OPEN_KEY = "oltc-working-open";
const WIDE_LANDSCAPE_MQ = "(min-width: 1280px) and (min-height: 760px)";
const EMBED = process.env.NEXT_PUBLIC_EMBED === "1";

/**
 * 计算过程 under the result (2026-12-20 Eric): folded on narrow screens and
 * embedded panels, open by default on wide landscape desktop unless the user
 * explicitly closed it. The formula renderer loads on demand or idle.
 */
export function Working({ lang, steps }: { lang: Lang; steps: FormulaStep[] }) {
  const [open, setOpen] = useState(false);
  const [Body, setBody] = useState<Body | null>(null);
  const [painted, setPainted] = useState(false);
  const setReady = () => setBody(() => body);
  // Setting the formulas costs several frames. They are set while the fold is
  // still shut, and it starts to open once they have been drawn.
  const shown = open && painted;
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const scrollRaf = useRef<number | null>(null);
  const touched = useRef(false);
  useEffect(() => {
    let cancelled = false;
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(OPEN_KEY);
    } catch {
      /* blocked storage */
    }
    const mq = !EMBED && typeof window.matchMedia === "function" ? window.matchMedia(WIDE_LANDSCAPE_MQ) : null;
    const shouldOpen = stored === "1" || (stored === null && Boolean(mq?.matches));
    const openWhenReady = () => {
      void loadBody()
        .then(() => {
          if (cancelled) return;
          setReady();
          if (!touched.current) setOpen(true);
        })
        .catch(() => {});
    };
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (touched.current || stored !== null) return;
      if (e.matches) openWhenReady();
      else setOpen(false);
    };
    mq?.addEventListener("change", onMediaChange);
    if (shouldOpen) {
      openWhenReady();
    } else {
      // Warm the module only. Mounting hidden formulas measures every equation
      // and can force a full layout in the middle of the first swipe.
      const go = () => { void loadBody().catch(() => {}); };
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(go, { timeout: 4000 });
      } else {
        timerId = setTimeout(go, 1500);
      }
    }
    return () => {
      cancelled = true;
      mq?.removeEventListener("change", onMediaChange);
      if (idleId != null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId != null) clearTimeout(timerId);
      if (scrollRaf.current != null) cancelAnimationFrame(scrollRaf.current);
    };
  }, []);
  useEffect(() => {
    if (!Body || painted) return;
    // Their fonts are asked for by the first layout; arriving halfway they
    // would set every formula again. A slow network does not hold the fold.
    let off = false;
    const late = setTimeout(() => setPainted(true), 400);
    let raf = requestAnimationFrame(() => {
      void Promise.resolve(document.fonts?.ready).then(() => {
        if (!off) raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => setPainted(true)); });
      });
    });
    return () => {
      off = true;
      clearTimeout(late);
      cancelAnimationFrame(raf);
    };
  }, [Body, painted]);
  const prepare = (e: { pointerType: string }) => {
    // A mouse on the button is about to click it; a finger may only be scrolling.
    void loadBody().then(() => { if (e.pointerType === "mouse") setReady(); }).catch(() => {});
  };
  const toggle = () => {
    touched.current = true;
    const next = !open;
    try {
      localStorage.setItem(OPEN_KEY, next ? "1" : "0");
    } catch {
      /* blocked storage */
    }
    if (!next) {
      // Only ease scrollTop when the pane is scrolled past the collapsed
      // maximum (`maxAfter`). If `scrollTop <= maxAfter`, leave scrollTop
      // untouched so the toggle button stays pinned right under the cursor.
      const pane = rootRef.current?.closest<HTMLElement>(".col-scroll");
      const delta = revealRef.current?.offsetHeight ?? 0;
      const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (pane && delta > 0 && !reduce) {
        const maxAfter = Math.max(0, pane.scrollHeight - delta - pane.clientHeight);
        const startTop = pane.scrollTop;
        if (startTop > maxAfter + 1) {
          if (scrollRaf.current != null) cancelAnimationFrame(scrollRaf.current);
          const startAt = performance.now();
          const dur = 200;
          const step = (now: number) => {
            const p = Math.min(1, (now - startAt) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            pane.scrollTop = startTop + (maxAfter - startTop) * eased;
            if (p < 1) scrollRaf.current = requestAnimationFrame(step);
            else scrollRaf.current = null;
          };
          scrollRaf.current = requestAnimationFrame(step);
        }
      }
    }
    // The chevron turns at once; the fold follows when the formulas are there.
    if (next && !Body) {
      requestAnimationFrame(() => setTimeout(() => void loadBody().then(setReady).catch(() => {})));
    }
    setOpen(next);
  };
  if (!steps.length) return null;
  return (
    <div ref={rootRef} className={cx("working no-print", open && "is-open")}>
      <button
        type="button"
        className="working-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        onPointerEnter={prepare}
      >
        {/* Variable, (x): reads as formulas; the calculator's keypad blurred at 18 px (2026-12-21 Eric). */}
        <VariableIcon className="working-icon h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
        <span>{WORKING_WORDS[lang].title}</span>
        <ChevronDownIcon className="working-chev h-4 w-4" strokeWidth={2} aria-hidden />
      </button>
      {/* aria-hidden, not inert: inert is inherited, so each toggle restyled every
          glyph of every formula in one frame. Nothing in here takes focus. */}
      <div ref={revealRef} id={id} className={cx("row-reveal working-reveal", shown && "is-open")} aria-hidden={!open}>
        <div>{Body ? <Body lang={lang} steps={steps} /> : null}</div>
      </div>
    </div>
  );
}
