"use client";

import {
  ArrowDownTrayIcon,
  ArrowLongRightIcon,
  ArrowTopRightOnSquareIcon,
  ChatBubbleLeftIcon,
  ComputerDesktopIcon,
  CheckIcon,
  CubeIcon,
  DocumentIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  LockClosedIcon,
  ServerStackIcon,
  Square2StackIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Cmd, CopyBtn, GuideStep } from "@/components/AgentsGuide";
import { LandFact, LandHero, useReveal } from "@/components/Landing";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { APP_VERSION } from "@/lib/appVersion";
import { copyText } from "@/lib/clipboard";
import { t } from "@/lib/i18n";
import { dshGuide } from "@/lib/i18nDsh";
import { agentGuide } from "@/lib/i18nAgents";
import { mcpGuide } from "@/lib/i18nMcp";
import { MCP_DOCS_URL, MCP_FILES, MCP_IMAGE, mcpFileUrl } from "@/lib/mcpRelease";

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

/** 2026-12-11: what most people need. The agent starts the MCP itself
 *  through npx, always the newest release, so there is nothing to update. */
const LOCAL_JSON = `{
  "mcpServers": {
    "oltc-selector": {
      "command": "npx",
      "args": ["-y", "-p", "oltc-selector@latest", "oltc-mcp"]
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
// The demo question's real answer (`npm run oltc -- --line "25MVA 110±8x1.25%/10.5kV YNd11" --tap neutral`, 2026-12-12).
const ASK_TYPE = "VCV-GIII-350Y/72.5-10193W";
const ASK_EXPORT = "CV2III-350Y/72.5-10193W";
const ASK_ALSO = "VCV-GIII-600Y/72.5-10193W";

/** Edge cases it also sizes (2026-12-12 Eric: a small section of its own,
 *  "…也能选，一笔带过"). Real CLI runs, `npm run oltc --` with, in order:
 *  `--kind auto --tap junction --hv 220 --mv 115 --mva 180 --pm 8 --step-pct 1.25`;
 *  `--mva 8 --kv 35 --tap neutral --reg linear --positions 7 --mount reactor`;
 *  `--line "2.5MVA 10±4x2.5%/0.4kV Dyn11" --tap line --mount dry`;
 *  `--line "16MVA 35±3x2.5%/10.5kV Dyn11" --tap line --winding delta`.
 *  Re-run them when the engine changes a type. Chinese shows the domestic
 *  name, other languages the export one, as on the selector page. */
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

/** The MCP page. 2026-12-11 Eric: too much for an ordinary user. Now a
 *  landing: one config to paste and a question, with a live-looking demo;
 *  the intranet server (download, run, connect) follows for IT, shown in full. */
export function McpGuide() {
  const lang = useAppLang();
  const c = mcpGuide(lang);
  const a = agentGuide(lang);
  const d = dshGuide(lang);
  const [copied, setCopied] = useState<string | null>(null);
  const [run, setRun] = useState<Run>("node");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runRefs = useRef<Record<Run, HTMLButtonElement | null>>({ node: null, docker: null });
  const main = useRef<HTMLElement>(null);
  useReveal(main);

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

      <main ref={main} lang={lang} className="cli mcp land mx-auto w-full">
        <LandHero title={c.title} lead={c.lead}>
          <button type="button" className="mcp-btn" onClick={() => onCopy("hero", LOCAL_JSON)}>
            {copied === "hero" ? (
              <CheckIcon className="h-4 w-4" aria-hidden />
            ) : (
              <Square2StackIcon className="h-4 w-4" aria-hidden />
            )}
            <span aria-live="polite">{copied === "hero" ? a.copied : c.copyConfig}</span>
          </button>
          <a className="mcp-btn-ghost" href="#server">
            <ServerStackIcon className="h-4 w-4" aria-hidden />
            {c.serverT}
          </a>
        </LandHero>

        <figure className="land-show mcp-demo" aria-label={c.s2t}>
          <div className="demo-chat">
            <p className="cli-bubble demo-ask">{c.ask}</p>
            <p className="demo-call">
              <WrenchScrewdriverIcon className="h-4 w-4 shrink-0" aria-hidden />
              <code>select_tap_changer</code>
              <CheckIcon className="demo-ok h-4 w-4 shrink-0" aria-hidden />
            </p>
            {/* The answer as an assistant writes it: text only, from the real run. */}
            <div className="demo-answer">
              <p className="demo-line demo-text" style={{ "--d": "3000ms" } as CSSProperties}>
                {c.replyWhy}
              </p>
              <p className="demo-line demo-type" style={{ "--d": "3300ms" } as CSSProperties}>
                <code translate="no">{ASK_TYPE}</code>
                <span>
                  {lang === "zh" ? "（" : " ("}
                  {c.exportLabel} <code translate="no">{ASK_EXPORT}</code>
                  {lang === "zh" ? "）" : ")"}
                </span>
              </p>
              <ul className="demo-facts">
                {c.facts.map((f, i) => (
                  <li key={f} className="demo-line" style={{ "--d": `${4300 + i * 260}ms` } as CSSProperties}>
                    {f}
                  </li>
                ))}
              </ul>
              <p className="demo-line demo-assume" style={{ "--d": "5200ms" } as CSSProperties}>
                <ExclamationTriangleIcon className="h-4 w-4 shrink-0" aria-hidden />
                <span>{c.assume}</span>
              </p>
              <p className="demo-line demo-also" style={{ "--d": "5550ms" } as CSSProperties}>
                {c.alsoLabel}
                {lang === "zh" ? "：" : ": "}
                <code translate="no">{ASK_ALSO}</code>
                <span className="demo-caret" aria-hidden />
              </p>
            </div>
          </div>
        </figure>

        <ol className="cli-steps">
          <GuideStep n={1} title={c.s1t} body={c.s1b}>
            <div className="mcp-code">
              <div className="mcp-code-head">
                <span>mcp.json</span>
                <CopyBtn id="local" text={LOCAL_JSON} small {...copyProps} />
              </div>
              <pre>
                <code>{LOCAL_JSON}</code>
              </pre>
            </div>
          </GuideStep>
          <GuideStep n={2} title={c.s2t} body={c.s2b}>
            <ul className="land-asks">
              {c.examples.map((q, i) => (
                <li key={q}>
                  <ChatBubbleLeftIcon className="land-asks-icon h-4 w-4 shrink-0" aria-hidden />
                  <span>{q}</span>
                  <CopyBtn id={`ask-${i}`} text={q} small {...copyProps} />
                </li>
              ))}
            </ul>
          </GuideStep>
        </ol>

        {/* No heading (2026-12-12 Eric): the three facts speak for themselves. */}
        <section className="land-band" aria-label={d.safeT}>
          <ul className="land-facts">
            <LandFact icon={<ComputerDesktopIcon />} title={c.localT} body={c.localB} />
            <LandFact icon={<LockClosedIcon />} title={c.privT} body={c.privB} />
            <LandFact icon={<EyeIcon />} title={c.readT} body={c.readB} />
          </ul>
        </section>

        <section className="cli-sec land-sec" aria-labelledby="mcp-edge-h">
          <h2 id="mcp-edge-h" className="cli-sec-h">
            {c.edgeT}
          </h2>
          <dl className="land-edges">
            {c.edges.map((name, i) => {
              const type = EDGE_TYPES[i];
              return type ? (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd translate="no">{lang === "zh" ? type.domestic : type.export}</dd>
                  <span className="land-edge-mark" aria-hidden translate="no">
                    {familyOf(lang === "zh" ? type.domestic : type.export)}
                  </span>
                </div>
              ) : null;
            })}
          </dl>
        </section>

        {/* Shown, not folded (2026-12-12 Eric): IT reads it as it is. */}
        <section id="server" className="land-more">
          <h2 className="land-more-head land-more-t">
            <ServerStackIcon className="h-5 w-5 shrink-0" aria-hidden />
            {c.serverT}
          </h2>
          <p className="land-more-lead">{c.serverB}</p>
          {/* The same three numbered steps as above (2026-12-12 Eric: "杂乱"). */}
          <ol className="cli-steps mcp-server-steps">
            <GuideStep n={1} title={c.download}>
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
                </div>
            </GuideStep>
            <GuideStep n={2} title={c.runT}>
                <div className="cli-tabs mcp-run-tabs" role="tablist" aria-label={c.runT} onKeyDown={onRunKey}>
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
            <GuideStep n={3} title={c.addT} body={c.addB}>
                <div className="mcp-code">
                  <div className="mcp-code-head">
                    <span>mcp.json</span>
                    <CopyBtn id="json" text={JSON_CONFIG} small {...copyProps} />
                  </div>
                  <pre>
                    <code>{JSON_CONFIG}</code>
                  </pre>
                </div>
            </GuideStep>
          </ol>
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
