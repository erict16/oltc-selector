"use client";

import {
  ArchiveBoxIcon,
  ArrowDownTrayIcon,
  ArrowLongRightIcon,
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  LanguageIcon,
  PaperAirplaneIcon,
  ShieldCheckIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactElement } from "react";
import { CopyBtn, GuideStep, TypeRow } from "@/components/AgentsGuide";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { copyText } from "@/lib/clipboard";
import { t } from "@/lib/i18n";
import { agentGuide } from "@/lib/i18nAgents";
import { dshGuide } from "@/lib/i18nDsh";
import { DSH_DOCS_URL, DSH_FILE, mcpFileUrl, RELEASES_URL } from "@/lib/mcpRelease";

const FOLDER = "~/oltc-selector-dsh";

/** Real runs of the plugin's tools (2026-12-11, v2.8.1):
 *  `select_tap_changer({ line: "25MVA 110±8x1.25%/10.5kV YNd11" })`, then
 *  the same transformer at 63 MVA through `read_selector_panel`. */
const ASK_ARGS = 'line: "25MVA 110±8x1.25%/10.5kV YNd11"';
const ASK_TYPE = "VCV-GIII-350Y/72.5-10193W";
const PANEL_ARGS = 'web: "…&mva=63&…"';
const PANEL_TYPE = "VCV-GIII-600Y/72.5-10193W";

/** The DeepSeek Harness plugin page (#113): download, add, ask, change it
 *  in the panel. Same column and timeline as the MCP page. */
export function DshGuide() {
  const lang = useAppLang();
  const c = dshGuide(lang);
  const a = agentGuide(lang);
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

      <main lang={lang} className="cli mcp dsh mx-auto w-full">
        <header className="cli-hero">
          <h1 className="cli-title">{c.title}</h1>
          <p className="cli-lead">{c.lead}</p>
        </header>

        <ol className="cli-steps">
          <GuideStep n={1} title={c.s1t} body={c.s1b}>
            <div className="mcp-dl">
              <div className="mcp-dl-main">
                <span className="mcp-dl-icon" aria-hidden>
                  <ArchiveBoxIcon className="h-5 w-5" />
                </span>
                <div className="mcp-dl-text">
                  <p className="mcp-dl-name">{DSH_FILE}</p>
                  <p className="mcp-dl-meta">DeepSeek Harness 0.2.2+ · 1.5 MB</p>
                </div>
                <a className="mcp-btn" href={mcpFileUrl(DSH_FILE)} download>
                  <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
                  {c.download}
                </a>
              </div>
              <div className="mcp-dl-foot">
                <a href={RELEASES_URL} target="_blank" rel="noreferrer">
                  {c.releases}
                  <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </div>
          </GuideStep>

          <GuideStep n={2} title={c.s2t} body={c.s2b}>
            <dl className="mcp-form">
              <div className="mcp-form-row">
                <dt>{c.fWhere}</dt>
                <dd>{c.fWhereV}</dd>
              </div>
              <div className="mcp-form-row">
                <dt>{c.fPath}</dt>
                <dd className="dsh-form-copy">
                  <code>{FOLDER}</code>
                  <CopyBtn id="folder" text={FOLDER} small {...copyProps} />
                </dd>
              </div>
              <div className="mcp-form-row">
                <dt>{c.fThen}</dt>
                <dd>{c.fThenV}</dd>
              </div>
            </dl>
            <p className="dsh-note">
              <InformationCircleIcon className="h-4 w-4 shrink-0" aria-hidden />
              <span>{c.pnpmNote}</span>
            </p>
          </GuideStep>

          <GuideStep n={3} title={c.s3t} body={c.s3b}>
            <div className="mcp-chat">
              <p className="cli-bubble">{c.ask}</p>
              <p className="mcp-call">
                <WrenchScrewdriverIcon className="h-4 w-4 shrink-0" aria-hidden />
                <code>
                  select_tap_changer<span>({ASK_ARGS})</span>
                </code>
              </p>
              <div className="dsh-card">
                <Bolt />
                <code className="dsh-card-model">{ASK_TYPE}</code>
                <span className="dsh-card-btn">{c.openPanel}</span>
              </div>
            </div>
          </GuideStep>

          <GuideStep n={4} title={c.s4t} body={c.s4b}>
            <div className="mcp-chat">
              <p className="dsh-send">
                <span className="dsh-card-btn">
                  <PaperAirplaneIcon className="h-3.5 w-3.5" aria-hidden />
                  {c.sendBack}
                </span>
              </p>
              <p className="mcp-call">
                <WrenchScrewdriverIcon className="h-4 w-4 shrink-0" aria-hidden />
                <code>
                  read_selector_panel<span>({PANEL_ARGS})</span>
                </code>
              </p>
              <div className="cli-reply">
                <TypeRow type={PANEL_TYPE} tag={a.tagOltc} />
                <p className="mcp-reply-why">{c.change}</p>
              </div>
            </div>
          </GuideStep>
        </ol>

        <section className="cli-sec" aria-labelledby="dsh-tools-h">
          <h2 id="dsh-tools-h" className="cli-sec-h">
            {c.toolsT}
          </h2>
          <ul className="cli-cases">
            <Tool name="select_tap_changer" desc={c.selDesc} input={'{ "mva": 25, "kv": 110, "tap": "neutral" }'} output={ASK_TYPE} />
            <Tool name="explain_type" desc={c.expDesc} input={'{ "type": "VCMIII-500D/72.5-10193W" }'} output='"exists": false' />
            <Tool name="read_selector_panel" desc={c.panelDesc} input={`{ ${PANEL_ARGS.replace("web:", '"web":')} }`} output={PANEL_TYPE} />
          </ul>
        </section>

        <section className="cli-sec" aria-labelledby="dsh-safe-h">
          <h2 id="dsh-safe-h" className="cli-sec-h">
            {c.safeT}
          </h2>
          <ul className="mcp-facts">
            <Fact icon={<ShieldCheckIcon />} title={c.offlineT} body={c.offlineB} />
            <Fact icon={<LanguageIcon />} title={c.namingT} body={c.namingB} />
            <Fact icon={<ArrowPathIcon />} title={c.updateT} body={c.updateB} />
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
          <Link href="/agents/" className="foot-dup">
            {t(lang, "agentChip")}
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

function Tool({ name, desc, input, output }: { name: string; desc: string; input: string; output: string }) {
  return (
    <li className="cli-case">
      <p className="cli-row-k">
        <code className="mcp-tool-name">{name}</code>
      </p>
      <div className="cli-case-body">
        <p className="cli-q">{desc}</p>
        <p className="mcp-io">
          <code className="mcp-io-in">{input}</code>
          <span className="mcp-io-res">
            <ArrowLongRightIcon className="h-4 w-4 shrink-0" aria-hidden />
            <code className="mcp-io-out">{output}</code>
          </span>
        </p>
      </div>
    </li>
  );
}

function Fact({ icon, title, body }: { icon: ReactElement; title: string; body: string }) {
  return (
    <li className="mcp-fact">
      <span className="mcp-fact-icon" aria-hidden>
        {icon}
      </span>
      <div>
        <p className="mcp-fact-t">{title}</p>
        <p className="mcp-fact-b">{body}</p>
      </div>
    </li>
  );
}
