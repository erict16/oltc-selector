"use client";

import { useEffect, useId, useState, type ComponentType } from "react";
import { ChevronDownIcon, VariableIcon } from "@heroicons/react/24/outline";
import type { Lang } from "@/lib/i18n";
import { WORKING_WORDS } from "@/lib/i18nWorking";
import type { FormulaStep } from "@/lib/working";
import { cx } from "./fields";

type Body = ComponentType<{ lang: Lang; steps: FormulaStep[] }>;
let body: Body | null = null;
const loadBody = (): Promise<Body> =>
  body ? Promise.resolve(body) : import("./WorkingBody").then((m) => (body = m.default));

const OPEN_KEY = "oltc-working-open";

/**
 * 计算过程 under the result (2026-12-20 Eric): folded, the same working the
 * AI plugin gives. The formula renderer loads only when the page is idle or
 * the fold is about to open, so the first paint carries none of it. Open or
 * closed is kept, like the language.
 */
export function Working({ lang, steps }: { lang: Lang; steps: FormulaStep[] }) {
  const [open, setOpen] = useState(false);
  const [Body, setBody] = useState<Body | null>(null);
  const ready = Body != null;
  const setReady = () => setBody(() => body);
  const id = useId();
  useEffect(() => {
    let was = false;
    try {
      was = localStorage.getItem(OPEN_KEY) === "1";
    } catch {
      /* blocked storage */
    }
    if (was) {
      void loadBody().then(() => {
        setReady();
        setOpen(true);
      });
      return;
    }
    // Load quietly once the page has settled, so opening never waits.
    const go = () => void loadBody().then(() => setReady());
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 1500);
  }, []);
  const toggle = () => {
    const next = !open;
    try {
      localStorage.setItem(OPEN_KEY, next ? "1" : "0");
    } catch {
      /* blocked storage */
    }
    if (next && !ready) {
      void loadBody().then(() => {
        setReady();
        setOpen(true);
      });
      return;
    }
    setOpen(next);
  };
  if (!steps.length) return null;
  return (
    <div className={cx("working no-print", open && "is-open")}>
      <button
        type="button"
        className="working-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        onPointerEnter={() => void loadBody()}
      >
        {/* Heroicons Variable, (x): reads as formulas; the calculator's keypad blurred at 18 px (2026-12-21 Eric). */}
        <VariableIcon className="working-icon h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
        <span>{WORKING_WORDS[lang].title}</span>
        <ChevronDownIcon className="working-chev h-4 w-4" strokeWidth={2} aria-hidden />
      </button>
      <div id={id} className={cx("row-reveal working-reveal", open && "is-open")} inert={!open}>
        <div>{Body ? <Body lang={lang} steps={steps} /> : null}</div>
      </div>
    </div>
  );
}
