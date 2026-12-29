"use client";

import { useEffect, useRef, useState, type PointerEvent, type UIEvent } from "react";
import Link from "next/link";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { ResultCard } from "@/components/selector/ResultCard";
import { ResultDock } from "@/components/selector/ResultDock";
import { CurrentSection } from "@/components/selector/CurrentSection";
import { RegulationSection } from "@/components/selector/RegulationSection";
import { SwitchSection } from "@/components/selector/SwitchSection";
import { TransformerSection } from "@/components/selector/TransformerSection";
import { useFormActions } from "@/components/selector/useFormActions";
import { useFormUrl } from "@/components/selector/useFormUrl";
import { useSelection, type Choice } from "@/components/selector/useSelection";
import { copyText } from "@/lib/clipboard";
import { INITIAL_FORM, type FormState } from "@/lib/formState";
import { t } from "@/lib/i18n";
import { dshGuide } from "@/lib/i18nDsh";

/** The DeepSeek Harness plugin's own copy of the page (OLTC_EMBED build). */
const EMBED = process.env.NEXT_PUBLIC_EMBED === "1";

export function SelectorApp() {
  const lang = useAppLang();
  // First paint is lib/formState INITIAL_FORM, so the tests start where the page does.
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const actions = useFormActions(setForm);
  /** A type picked from 其他可选; it lapses when the inputs give another first type. */
  const [choice, setChoice] = useState<Choice | null>(null);
  const earthRef = useRef<() => void>(null);
  /** A reset also folds the withstand boxes that were opened and left empty. */
  const [resets, setResets] = useState(0);
  const sel = useSelection(form, lang, choice);
  const pickModel = (model: string) => {
    if (!sel.firstModel) return;
    setChoice(model === sel.firstModel ? null : { first: sel.firstModel, model });
  };

  /** The tender line a shared link was filled from; it stays in the link. */
  const [readText, setReadText] = useState("");

  useFormUrl(form, readText, (d) => {
    actions.replace(d.form);
    setReadText(d.line);
  });

  const [copiedModel, setCopiedModel] = useState<string | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [confirmPhase, setConfirmPhase] = useState<"closed" | "open" | "leaving">("closed");
  const [resetToast, setResetToast] = useState<{ id: number; key: "resetDone" | "resetAlready" } | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confirmRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    return () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    };
  }, []);
  const closeConfirm = () => {
    setConfirmPhase((phase) => {
      if (phase !== "open") return phase;
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return "closed";
      leaveTimer.current = setTimeout(() => setConfirmPhase("closed"), 170);
      return "leaving";
    });
  };
  useEffect(() => {
    if (confirmPhase !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeConfirm();
    };
    const onPointerDown = (e: globalThis.PointerEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (confirmRef.current?.contains(target)) return;
      if (target.closest(".brand-reset")) return;
      closeConfirm();
    };
    const timer = setTimeout(closeConfirm, 6500);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [confirmPhase]);
  const isAtDefault = () => {
    if (choice !== null || readText !== "") return false;
    for (const k of Object.keys(INITIAL_FORM) as (keyof FormState)[]) {
      if (form[k] !== INITIAL_FORM[k]) return false;
    }
    return true;
  };
  const scrollToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    window.scrollTo({ top: 0, behavior });
    document.querySelectorAll<HTMLElement>(".col-scroll").forEach((el) => {
      if (el.scrollTop > 0) el.scrollTo({ top: 0, behavior });
    });
  };
  const showToast = (key: "resetDone" | "resetAlready") => {
    setResetToast((prev) => ({ id: (prev?.id ?? 0) + 1, key }));
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setResetToast(null), 2000);
  };
  const requestReset = () => {
    if (confirmPhase === "open") {
      closeConfirm();
      return;
    }
    if (isAtDefault()) {
      scrollToTop();
      showToast("resetAlready");
      return;
    }
    setResetToast(null);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setConfirmPhase("open");
  };
  const confirmReset = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setConfirmPhase("closed");
    actions.replace(INITIAL_FORM);
    setResets((n) => n + 1);
    setChoice(null);
    setReadText("");
    scrollToTop();
    showToast("resetDone");
  };
  /** `mark` names what shows 已复制; the copied text itself by default. */
  const copyModel = async (text: string, mark: string = text) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopiedModel(mark);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopiedModel(null), 2000);
  };

  useEffect(() => {
    const name = t(lang, "title");
    const title = name === "OLTC Selector" ? name : `${name} · OLTC Selector`;
    document.title = title;
    // Next writes the static title again after hydration: keep ours.
    const keep = new MutationObserver(() => {
      if (document.title !== title) document.title = title;
    });
    keep.observe(document.head, { childList: true, characterData: true, subtree: true });
    return () => keep.disconnect();
  }, [lang]);

  const resultCardRef = useRef<HTMLElement | null>(null);
  const scrollTimers = useRef(new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>());
  const scheduleHideScrollbar = (el: HTMLElement) => {
    const prev = scrollTimers.current.get(el);
    if (prev) clearTimeout(prev);
    scrollTimers.current.set(
      el,
      setTimeout(() => {
        delete el.dataset.scrolling;
      }, 700),
    );
  };
  const showScrollbar = (e: UIEvent<HTMLElement>) => {
    if (window.innerWidth < 1024) return;
    const el = e.currentTarget;
    if (el.scrollHeight <= el.clientHeight) return;
    if (el.dataset.scrolling !== "hover") el.dataset.scrolling = "1";
    scheduleHideScrollbar(el);
  };
  const moveScrollbar = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || window.innerWidth < 1024) return;
    const el = e.currentTarget;
    if (el.scrollHeight <= el.clientHeight) return;
    const rect = el.getBoundingClientRect();
    if (e.clientX >= rect.right - 14) {
      const prev = scrollTimers.current.get(el);
      if (prev) clearTimeout(prev);
      el.dataset.scrolling = "hover";
      return;
    }
    // Moving over the form no longer brings the bar back: it showed in the
    // gap between the cards at every mouse move (2026-12-21 Eric). Only
    // scrolling or the pointer on the bar itself shows it.
    if (el.dataset.scrolling === "hover") {
      el.dataset.scrolling = "1";
      scheduleHideScrollbar(el);
    }
  };
  const leaveScrollbar = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    if (!el.dataset.scrolling) return;
    if (el.dataset.scrolling === "hover") el.dataset.scrolling = "1";
    scheduleHideScrollbar(el);
  };

  const jump = useRef<AbortController | null>(null);
  useEffect(() => () => jump.current?.abort(), []);
  const jumpToResult = () => {
    jump.current?.abort();
    resultCardRef.current?.focus({ preventScroll: true });
    // The pane's scroll margin differs from the sticky header plus page padding.
    // Target the document origin and let a new gesture take over immediately.
    const from = window.scrollY;
    if (from <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const motion = new AbortController();
    jump.current = motion;
    const stop = () => motion.abort();
    for (const event of ["pointerdown", "touchstart", "wheel", "keydown"]) {
      window.addEventListener(event, stop, { passive: true, capture: true, signal: motion.signal });
    }
    const duration = Math.min(560, 300 + from * 0.1);
    const start = performance.now();
    const step = (now: number) => {
      if (motion.signal.aborted) return;
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      // Ease in briefly, then decelerate to zero velocity at the top.
      window.scrollTo({ top: from * (1 - t) ** 3 * (1 + 3 * t), behavior: "instant" });
      if (t < 1) requestAnimationFrame(step);
      else stop();
    };
    requestAnimationFrame(step);
  };

  return (
    <div className={`page selector-page flex w-full min-w-0 flex-1 flex-col${EMBED ? " is-embed" : ""}`}>
      {/* The plugin panel has the chat's language and its own title (2026-12-12 Eric). */}
      {EMBED ? null : <TopBar lang={lang} current="home" onReset={requestReset} />}
      {confirmPhase !== "closed" ? (
        <div
          ref={confirmRef}
          className={`reset-toast is-confirm${confirmPhase === "leaving" ? " is-leaving" : ""}`}
          role="alertdialog"
          aria-label={t(lang, "resetConfirm")}
        >
          <span>{t(lang, "resetConfirm")}</span>
          <span className="reset-actions">
            <button
              type="button"
              className="reset-cancel"
              onClick={closeConfirm}
            >
              {t(lang, "resetCancel")}
            </button>
            <button
              type="button"
              className="reset-ok"
              onClick={confirmReset}
            >
              {t(lang, "resetOk")}
            </button>
          </span>
        </div>
      ) : resetToast ? (
        <div key={resetToast.id} className="reset-toast" role="status" aria-live="polite">
          <CheckCircleIcon className="h-4 w-4 shrink-0 text-[var(--color-accent)]" strokeWidth={1.75} aria-hidden />
          <span>{t(lang, resetToast.key)}</span>
        </div>
      ) : null}
      <div className="page-grid mx-auto grid w-full max-w-[1280px] flex-1 items-start gap-4 px-0 pt-4 pb-6 sm:gap-6 sm:px-8 sm:pt-8 lg:grid-cols-[minmax(25rem,2fr)_minmax(0,3fr)] lg:gap-8 lg:pb-10">
        <form
          className="col-scroll form-col flex min-w-0 flex-col"
          onPointerMove={moveScrollbar}
          onPointerLeave={leaveScrollbar}
          onScroll={showScrollbar}
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="w-full">

          <div className="sheet">
            <TransformerSection lang={lang} form={form} actions={actions} />
            <CurrentSection lang={lang} form={form} actions={actions} />
            <RegulationSection lang={lang} form={form} actions={actions} sel={sel} />
            <SwitchSection key={resets} earthRef={earthRef} lang={lang} form={form} actions={actions} sel={sel} />
          </div>
          </div>
        </form>

        <aside
          className="col-scroll result-pane flex min-w-0 scroll-mt-16 flex-col lg:self-stretch"
          onPointerMove={moveScrollbar}
          onPointerLeave={leaveScrollbar}
          onScroll={showScrollbar}
        >
          <ResultCard
            lang={lang}
            form={form}
            sel={sel}
            onEarth={() => {
              jump.current?.abort();
              earthRef.current?.();
            }}
            cardRef={resultCardRef}
            onTap={actions.pickTap}
            onPickModel={pickModel}
            copiedModel={copiedModel}
            copyModel={copyModel}
          />
        </aside>
      </div>

      <footer className="page-foot">
        <nav aria-label={t(lang, "title")}>
          {EMBED ? null : (
            <>
              <Link prefetch={false} href="/changelog/" className="foot-dup">{t(lang, "footChangelog")}</Link>
              <Link prefetch={false} href="/plugin/" className="foot-dup">{dshGuide(lang).tab}</Link>
            </>
          )}
          <Link prefetch={false} href="/terms/">{t(lang, "navTerms")}</Link>
          <Link prefetch={false} href="/privacy/">{t(lang, "footPrivacy")}</Link>
        </nav>
      </footer>

      <ResultDock
        lang={lang}
        sel={sel}
        cardRef={resultCardRef}
        onJump={jumpToResult}
      />
    </div>
  );
}
