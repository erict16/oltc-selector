"use client";

import { useEffect, useRef, useState, type PointerEvent, type UIEvent } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { ResultCard } from "@/components/selector/ResultCard";
import { ResultDock } from "@/components/selector/ResultDock";
import { DutySection } from "@/components/selector/DutySection";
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
  useEffect(() => {
    return () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    };
  }, []);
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

  const resultPaneRef = useRef<HTMLElement | null>(null);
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
    const el = e.currentTarget;
    if (el.scrollHeight <= el.clientHeight) return;
    if (el.dataset.scrolling !== "hover") el.dataset.scrolling = "1";
    scheduleHideScrollbar(el);
  };
  const moveScrollbar = (e: PointerEvent<HTMLElement>) => {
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
    const el = e.currentTarget;
    if (!el.dataset.scrolling) return;
    if (el.dataset.scrolling === "hover") el.dataset.scrolling = "1";
    scheduleHideScrollbar(el);
  };
  /** Phones: the dock hides while the full result card is on screen. The
   *  result comes first, so it starts hidden: no bar rising and falling as
   *  the page opens. */
  const [resultInView, setResultInView] = useState(true);
  // Measured on scroll and resize, not with an IntersectionObserver: inside
  // the DeepSeek Harness panel the observer reported the result as off
  // screen while it was in view, so the bar sat over it (2026-12-12).
  // The card, not its pane: on a phone the pane stretches to the page's
  // height and always counted as on screen.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = resultCardRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
        setResultInView(seen >= Math.min(120, r.height * 0.15));
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true, capture: true });
    window.addEventListener("resize", check);
    window.addEventListener("hashchange", check);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check, true);
      window.removeEventListener("resize", check);
      window.removeEventListener("hashchange", check);
    };
  }, []);

  const jumpToResult = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultPaneRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    // The dock hides once the card is in view; keep focus somewhere visible.
    resultCardRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className={`page selector-page flex w-full min-w-0 flex-1 flex-col${EMBED ? " is-embed" : ""}`}>
      {/* The plugin panel has the chat's language and its own title (2026-12-12 Eric). */}
      {EMBED ? null : <TopBar lang={lang} current="home" />}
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
            <DutySection lang={lang} form={form} actions={actions} sel={sel} />
            <SwitchSection lang={lang} form={form} actions={actions} />
          </div>
          </div>
        </form>

        <aside
          ref={resultPaneRef}
          className="col-scroll result-pane flex min-w-0 scroll-mt-16 flex-col lg:self-stretch"
          onPointerMove={moveScrollbar}
          onPointerLeave={leaveScrollbar}
          onScroll={showScrollbar}
        >
          <ResultCard
            lang={lang}
            form={form}
            sel={sel}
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
              <Link href="/changelog/" className="foot-dup">{t(lang, "footChangelog")}</Link>
              <Link href="/plugin/" className="foot-dup">{dshGuide(lang).tab}</Link>
            </>
          )}
          <Link href="/terms/">{t(lang, "navTerms")}</Link>
          <Link href="/privacy/">{t(lang, "footPrivacy")}</Link>
        </nav>
      </footer>

      <ResultDock
        lang={lang}
        sel={sel}
        hidden={resultInView}
        onJump={jumpToResult}
      />
    </div>
  );
}
