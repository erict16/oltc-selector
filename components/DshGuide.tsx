"use client";

import {
  ArrowDownTrayIcon,
  ArrowTopRightOnSquareIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  EyeIcon,
  LockClosedIcon,
  SignalSlashIcon,
  Square2StackIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CopyBtn, GuideStep, TypeRow } from "@/components/AgentsGuide";
import { LandEdges, LandFact, LandHero, useReveal } from "@/components/Landing";
import { OtherPlugins } from "@/components/OtherPlugins";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { copyText } from "@/lib/clipboard";
import { t } from "@/lib/i18n";
import { agentGuide } from "@/lib/i18nAgents";
import { dshGuide } from "@/lib/i18nDsh";
import { mcpGuide } from "@/lib/i18nMcp";
import { DSH_DOCS_URL, DSH_FILE, DSH_FILE_SIZE, DSH_PACKAGE, mcpFileUrl } from "@/lib/mcpRelease";

/** Real runs of the plugin's tools (2026-12-11, v2.8.1):
 *  `select_tap_changer({ line: "25MVA 110±8x1.25%/10.5kV YNd11" })`, then
 *  the same transformer at 63 MVA through `read_selector_panel`. */
const ASK_TYPE = "VCV-GIII-350Y/72.5-10193W";
const PANEL_TYPE = "VCV-GIII-600Y/72.5-10193W";
/** A real DeepSeek Harness 0.2.2 window with the plugin's panel open
 *  (2026-12-11, v2.8.1), one in Chinese and one in English. */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** public/dsh/demo.mp4, cut from one window-only recording of the real app
 *  (2026-12-12): SHZV coarse-fine, a 3×CMI autotransformer, a WSL OCTC.
 *  demo-en.mp4 is the same three asks in English (2026-12-13 Eric): every
 *  language but Chinese plays it. */
const DEMO_W = 1600;
const DEMO_H = 1026;

/** The DeepSeek Harness plugin page (#113), a landing like the MCP page:
 *  the real window up top, then add by name, ask, change it in the panel.
 *  Installed from npm, so DeepSeek Harness offers the updates itself. */
export function DshGuide() {
  const lang = useAppLang();
  const c = dshGuide(lang);
  const DEMO = lang === "zh" ? "demo" : "demo-en";
  const m = mcpGuide(lang);
  const a = agentGuide(lang);
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const main = useRef<HTMLElement>(null);
  useReveal(main);
  // Reduced motion: the first frame stands still, with its controls.
  const demo = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = demo.current;
    if (!v || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.pause();
    v.controls = true;
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onCopy = async (id: string, text: string) => {
    if (!(await copyText(text))) return;
    setCopied(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 2000);
  };
  const copyProps = { copied, copyLabel: a.copy, copiedLabel: a.copied, onCopy };

  return (
    <div className="page doc-page flex w-full min-w-0 flex-1 flex-col">
      <TopBar lang={lang} current="dsh" />

      <main ref={main} lang={lang} className="cli mcp dsh land mx-auto w-full">
        <LandHero title={c.title} lead={c.lead}>
          {/* 2026-12-13 Eric: one sentence to paste to the AI agent, which
              installs the plugin with its own commands (DeepSeek Harness's
              AI cannot install plugins, so the sentence points it to
              插件 › 添加插件). */}
          <button type="button" className="mcp-btn" onClick={() => onCopy("hero", c.installAsk)}>
            {copied === "hero" ? (
              <CheckIcon className="h-4 w-4" aria-hidden />
            ) : (
              <Square2StackIcon className="h-4 w-4" aria-hidden />
            )}
            <span aria-live="polite">{copied === "hero" ? a.copied : c.copyName}</span>
          </button>
          <a className="mcp-btn-ghost" href={mcpFileUrl(DSH_FILE)} download>
            <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
            {c.zipLink}
            <span className="land-cta-size">{DSH_FILE_SIZE}</span>
          </a>
        </LandHero>

        <figure className="land-show dsh-show">
          {/* A real run in DeepSeek Harness: ask, the panel opens, a change in
              the chat moves it, a change in the panel goes back (3.0.1). */}
          <video
            ref={demo}
            src={`${BASE}/dsh/${DEMO}.mp4`}
            // The video's own first frame (2026-12-12): a later frame here
            // jumped back to the empty window when playing began.
            poster={`${BASE}/dsh/${DEMO}.webp`}
            aria-label={c.shotAlt}
            width={DEMO_W}
            height={DEMO_H}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        </figure>

        <LandEdges id="dsh-edge-h" title={m.edgeT} names={m.edges} lang={lang} />

        <ol className="cli-steps">
          <GuideStep n={1} title={c.s1t} body={c.s1b}>
            <dl className="mcp-form">
              <div className="mcp-form-row">
                <dt>{c.fWhere}</dt>
                <dd>{c.fWhereV}</dd>
              </div>
              <div className="mcp-form-row">
                <dt>{c.fName}</dt>
                <dd className="dsh-form-copy">
                  <code>{DSH_PACKAGE}</code>
                  <CopyBtn id="name" text={DSH_PACKAGE} small {...copyProps} />
                </dd>
              </div>
              <div className="mcp-form-row">
                <dt>{c.fThen}</dt>
                <dd>{c.fThenV}</dd>
              </div>
            </dl>
            <p className="dsh-note">
              <InformationCircleIcon className="h-4 w-4 shrink-0" aria-hidden />
              <span>
                {c.zipB}{" "}
                <a className="cli-link" href={mcpFileUrl(DSH_FILE)} download>
                  {c.zipLink}
                </a>
              </span>
            </p>
          </GuideStep>

          <GuideStep n={2} title={c.s2t} body={c.s2b}>
            <div className="mcp-chat">
              <p className="cli-bubble">{c.ask}</p>
              <div className="dsh-card">
                <Bolt />
                <code className="dsh-card-model">{ASK_TYPE}</code>
                <span className="dsh-card-btn">{c.openPanel}</span>
              </div>
            </div>
          </GuideStep>

          <GuideStep n={3} title={c.s3t} body={c.s3b}>
            <div className="mcp-chat">
              <div className="cli-reply">
                <TypeRow type={PANEL_TYPE} tag={a.tagOltc} />
                <p className="mcp-reply-why">{c.change}</p>
              </div>
            </div>
          </GuideStep>
        </ol>

        <OtherPlugins title={c.plugT} {...copyProps} />

        {/* No heading (2026-12-12 Eric): the three facts speak for themselves. */}
        <section className="land-band" aria-label={c.safeT}>
          <ul className="land-facts">
            <LandFact icon={<SignalSlashIcon />} title={c.offlineT} body={c.offlineB} />
            <LandFact icon={<LockClosedIcon />} title={c.privT} body={c.privB} />
            <LandFact icon={<EyeIcon />} title={c.readT} body={c.readB} />
          </ul>
        </section>

        <div className="cli-end">
          <p className="cli-limit">
            <ExclamationTriangleIcon className="h-4 w-4 shrink-0" aria-hidden />
            {a.limit}
          </p>
          <a className="cli-link" href={DSH_DOCS_URL} target="_blank" rel="noreferrer">
            {c.docs}
            <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </main>

      <footer className="page-foot">
        <nav aria-label={t(lang, "title")}>
          <Link href="/">{t(lang, "title")}</Link>
          <Link href="/mcp/" className="foot-dup">
            MCP
          </Link>
          <Link href="/changelog/" className="foot-dup">
            {t(lang, "changelogTitle")}
          </Link>
          <Link href="/terms/">{t(lang, "navTerms")}</Link>
          <Link href="/privacy/">{t(lang, "navPrivacy")}</Link>
        </nav>
      </footer>
    </div>
  );
}

/** The app icon (app/icon.svg), as the plugin's tool row shows it. */
function Bolt() {
  return (
    <svg className="dsh-card-icon" viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="dsh-bolt" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#FFE55C" />
          <stop offset="0.55" stopColor="#FFCA1F" />
          <stop offset="1" stopColor="#FFAA00" />
        </linearGradient>
      </defs>
      <path
        d="M12.6 2.2h9.1l-4.3 10.4h7.9L11.2 30.2l3.4-12.6H6.9z"
        fill="url(#dsh-bolt)"
        stroke="#F09A00"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
