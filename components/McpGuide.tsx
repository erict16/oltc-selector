"use client";

import {
  ArrowDownTrayIcon,
  ArrowLongRightIcon,
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  CubeIcon,
  DocumentIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  KeyIcon,
  ShieldCheckIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactElement } from "react";
import { Cmd, CopyBtn, GuideStep, TypeRow } from "@/components/AgentsGuide";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { APP_VERSION } from "@/lib/appVersion";
import { copyText } from "@/lib/clipboard";
import { t } from "@/lib/i18n";
import { dshGuide } from "@/lib/i18nDsh";
import { agentGuide } from "@/lib/i18nAgents";
import { mcpGuide } from "@/lib/i18nMcp";
import { MCP_DOCS_URL, MCP_FILES, MCP_IMAGE, mcpFileUrl, RELEASES_URL } from "@/lib/mcpRelease";

const URL_EXAMPLE = "http://<server>:8787/mcp";
const TOKEN = "change-me";
const JSON_CONFIG = `{
  "mcpServers": {
    "oltc-selector": {
      "url": "${URL_EXAMPLE}",
      "headers": { "Authorization": "Bearer ${TOKEN}" }
    }
  }
}`;

const RUN: Record<"node" | "docker", string[]> = {
  node: [`OLTC_MCP_TOKEN=${TOKEN} node ${MCP_FILES.js} --http --host 0.0.0.0 --port 8787`],
  docker: [
    `docker load -i ${MCP_FILES.amd64}`,
    `docker run -d --name oltc-mcp -p 8787:8787 -e OLTC_MCP_TOKEN=${TOKEN} ${MCP_IMAGE}`,
  ],
};
const HEALTH = "curl http://127.0.0.1:8787/healthz";
type Run = keyof typeof RUN;
const RUNS: Run[] = ["node", "docker"];
const RUN_NAME: Record<Run, string> = { node: "Node.js", docker: "Docker" };

/** A real run (2026-12-11, v2.8.1, domestic names by default):
 *  `select_tap_changer({ line: "25MVA 110±8x1.25%/10.5kV YNd11" })`. */
const ASK_ARGS = 'line: "25MVA 110±8x1.25%/10.5kV YNd11"';
const ASK_TYPE = "VCV-GIII-350Y/72.5-10193W";
const ASK_TYPE_126 = "VCV-GIII-350Y/126-10193W";

/** The MCP page (2026-12-10 Eric: "MCP 的页面做好看点"). For the IT person
 *  who puts the selector into an intranet agent: download, run, add to the
 *  platform, ask. Same column and timeline as the CLI page. */
export function McpGuide() {
  const lang = useAppLang();
  const c = mcpGuide(lang);
  const a = agentGuide(lang);
  const [copied, setCopied] = useState<string | null>(null);
  const [run, setRun] = useState<Run>("node");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runRefs = useRef<Record<Run, HTMLButtonElement | null>>({ node: null, docker: null });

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

  const onRunKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = RUNS[(RUNS.indexOf(run) + step + RUNS.length) % RUNS.length]!;
    setRun(next);
    runRefs.current[next]?.focus();
  };

  return (
    <div className="page doc-page flex w-full min-w-0 flex-1 flex-col">
      <TopBar lang={lang} current="mcp" />

      <main lang={lang} className="cli mcp mx-auto w-full">
        <header className="cli-hero">
          <h1 className="cli-title">{c.title}</h1>
          <p className="cli-lead">{c.lead}</p>
        </header>

        <ol className="cli-steps">
          <GuideStep n={1} title={c.s1t} body={c.s1b}>
            <div className="mcp-dl">
              <div className="mcp-dl-main">
                <span className="mcp-dl-icon" aria-hidden>
                  <DocumentIcon className="h-5 w-5" />
                </span>
                <div className="mcp-dl-text">
                  <p className="mcp-dl-name">{MCP_FILES.js}</p>
                  <p className="mcp-dl-meta">Node.js 20+ · 2 MB</p>
                </div>
                <a className="mcp-btn" href={mcpFileUrl(MCP_FILES.js)} download>
                  <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
                  {c.download}
                </a>
              </div>
              <ul className="mcp-dl-list">
                {(
                  [
                    ["amd64", "x86", MCP_FILES.amd64],
                    ["arm64", "ARM", MCP_FILES.arm64],
                  ] as const
                ).map(([arch, cpu, file]) => (
                  <li key={arch} className="mcp-dl-row">
                    <CubeIcon className="mcp-dl-row-icon h-4 w-4" aria-hidden />
                    <span className="mcp-dl-row-k">Docker</span>
                    <span className="mcp-dl-row-arch">
                      {cpu} <span>{arch}</span>
                    </span>
                    <a className="mcp-btn-ghost" href={mcpFileUrl(file)} aria-label={`${c.download}: ${file}`}>
                      <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
                      {c.download}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mcp-dl-foot">
                <a href={mcpFileUrl(MCP_FILES.sums)}>{c.sums}</a>
                <a href={RELEASES_URL} target="_blank" rel="noreferrer">
                  {c.releases}
                  <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </div>
          </GuideStep>

          <GuideStep n={2} title={c.s2t} body={c.s2b}>
            <div className="cli-tabs mcp-run-tabs" role="tablist" aria-label={c.s2t} onKeyDown={onRunKey}>
              {RUNS.map((k) => (
                <button
                  key={k}
                  ref={(el) => {
                    runRefs.current[k] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`run-${k}`}
                  aria-selected={run === k}
                  aria-controls="run-panel"
                  tabIndex={run === k ? 0 : -1}
                  className="cli-tab"
                  onClick={() => setRun(k)}
                >
                  {RUN_NAME[k]}
                </button>
              ))}
            </div>
            <div role="tabpanel" id="run-panel" aria-labelledby={`run-${run}`} className="mcp-run">
              {RUN[run].map((cmd, i) => (
                <Cmd key={cmd} id={`run-${run}-${i}`} command={cmd} {...copyProps} />
              ))}
              <Cmd id="health" command={HEALTH} {...copyProps} />
              <p className="cli-out">
                <ArrowLongRightIcon className="h-4 w-4 shrink-0" aria-hidden />
                <code>{`{"ok":true,"version":"${APP_VERSION}"}`}</code>
              </p>
            </div>
          </GuideStep>

          <GuideStep n={3} title={c.s3t} body={c.s3b}>
            <dl className="mcp-form">
              {(
                [
                  [c.fName, "oltc-selector"],
                  [c.fUrl, URL_EXAMPLE],
                  [c.fTransport, "Streamable HTTP"],
                  [c.fHeader, `Authorization: Bearer ${TOKEN}`],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="mcp-form-row">
                  <dt>{k}</dt>
                  <dd>
                    <code>{v}</code>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mcp-code">
              <div className="mcp-code-head">
                <span>{c.jsonT}</span>
                <CopyBtn id="json" text={JSON_CONFIG} small {...copyProps} />
              </div>
              <pre>
                <code>{JSON_CONFIG}</code>
              </pre>
            </div>
          </GuideStep>

          <GuideStep n={4} title={c.s4t} body={c.s4b}>
            <div className="mcp-chat">
              <p className="cli-bubble">{c.ask}</p>
              <p className="mcp-call">
                <WrenchScrewdriverIcon className="h-4 w-4 shrink-0" aria-hidden />
                <code>
                  select_tap_changer<span>({ASK_ARGS})</span>
                </code>
              </p>
              <div className="cli-reply">
                <TypeRow type={ASK_TYPE} tag={a.tagOltc} />
                <p className="mcp-reply-why">{c.replyWhy}</p>
                <p className="mcp-reply-note">
                  <ExclamationTriangleIcon className="h-4 w-4 shrink-0" aria-hidden />
                  <span>
                    {c.replyNote.split("{type}")[0]}
                    <code className="mcp-nowrap">{ASK_TYPE_126}</code>
                    {c.replyNote.split("{type}")[1]}
                  </span>
                </p>
              </div>
            </div>
          </GuideStep>
        </ol>

        <section className="cli-sec" aria-labelledby="mcp-tools-h">
          <h2 id="mcp-tools-h" className="cli-sec-h">
            {c.toolsT}
          </h2>
          <ul className="cli-cases">
            <Tool
              name="select_tap_changer"
              desc={c.selDesc}
              input={'{ "mva": 25, "kv": 110, "tap": "neutral" }'}
              output={ASK_TYPE}
            />
            <Tool
              name="explain_type"
              desc={c.expDesc}
              input={'{ "type": "VCMIII-500D/72.5-10193W" }'}
              output='"exists": false'
            />
          </ul>
        </section>

        <section className="cli-sec" aria-labelledby="mcp-safe-h">
          <h2 id="mcp-safe-h" className="cli-sec-h">
            {c.safeT}
          </h2>
          <ul className="mcp-facts">
            <Fact icon={<ShieldCheckIcon />} title={c.noNetT} body={c.noNetB} />
            <Fact icon={<EyeIcon />} title={c.readOnlyT} body={c.readOnlyB} />
            <Fact icon={<KeyIcon />} title={c.tokenT} body={c.tokenB} />
            <Fact icon={<ArrowPathIcon />} title={c.updateT} body={c.updateB} />
          </ul>
        </section>

        <div className="cli-end">
          <p className="cli-limit">
            <ExclamationTriangleIcon className="h-4 w-4 shrink-0" aria-hidden />
            {a.limit}
          </p>
          <span className="mcp-end-links">
            <Link className="cli-link" href="/agents/">
              {c.cliLink}
            </Link>
            <a className="cli-link" href={MCP_DOCS_URL} target="_blank" rel="noreferrer">
              {c.docs}
              <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" aria-hidden />
            </a>
          </span>
        </div>
      </main>

      <footer className="page-foot">
        <nav aria-label={t(lang, "title")}>
          <Link href="/">{t(lang, "title")}</Link>
          <Link href="/dsh/" className="foot-dup">
            {dshGuide(lang).tab}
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
