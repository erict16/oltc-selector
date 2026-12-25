"use client";

import {
  ArrowDownTrayIcon,
  ArrowLongRightIcon,
  ArrowTopRightOnSquareIcon,
  CheckIcon,
  ChevronDownIcon,
  CubeIcon,
  DocumentIcon,
  ExclamationTriangleIcon,
  ServerStackIcon,
  Square2StackIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Cmd, CopyBtn, GuideStep } from "@/components/AgentsGuide";
import { LandEdges, LandHero, useReveal } from "@/components/Landing";
import { Gradient } from "stripe-gradient";
import { TransformerSketch } from "@/components/TransformerPicker";
import { OtherPlugins } from "@/components/OtherPlugins";
import { TopBar } from "@/components/TopBar";
import { useAppLang } from "@/components/LangProvider";
import { copyText } from "@/lib/clipboard";
import { t } from "@/lib/i18n";
import { agentGuide } from "@/lib/i18nAgents";
import { dshGuide } from "@/lib/i18nDsh";
import { mcpGuide } from "@/lib/i18nMcp";
import { DOWNLOAD_VERSION, MCP_FILE_SIZE, MCP_DOCS_URL, MCP_FILES, MCP_IMAGE, mcpFileUrl } from "@/lib/mcpRelease";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DEMO_W = 1600;
const DEMO_H = 1040;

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

/** 提问示例: real CLI runs (3.5.0, 2026-12-18); the type and why are its answer. Re-run when the engine changes a type. */
const SHOWCASE = [
  {
    id: "auto",
    tagZh: "220 kV 自耦变",
    tagEn: "220 kV Auto",
    promptZh: "一台 250 MVA 自耦变压器，225±8×1.25%/115/23 kV，YNa0d11。中压线端调压，用哪款有载分接开关？请说明选型依据。",
    promptEn: "250 MVA 225±8×1.25%/115/23 kV YNa0d11 autotransformer, tapped at the MV line end: pick an OLTC and explain why.",
    typeZh: "3xVCMI-1500/170C-10193W",
    typeEn: "3xCM2I-1500/170C-10193W",
    whyZh: "最低档 1395 A，选 1500 A；对地 Um 170 kV。",
    whyEn: "1395 A at the lowest tap, so 1500 A; Um 170 kV to earth.",
  },
  {
    id: "compound",
    tagZh: "110 kV 主变",
    tagEn: "110 kV OLTC",
    promptZh: "63 MVA 双绕组主变，110±8×1.25%/10.5 kV，YNd11。高压中性点调压，帮我选一款有载分接开关。",
    promptEn: "63 MVA 110±8×1.25%/10.5 kV YNd11 two-winding transformer, HV neutral end: pick an OLTC.",
    typeZh: "VCV-GIII-600Y/72.5-10193W",
    typeEn: "CV2III-600Y/72.5-10193W",
    whyZh: "最低档 367 A，选 600 A；中性点 Um 72.5 kV。",
    whyEn: "367 A at the lowest tap, so 600 A; neutral Um 72.5 kV.",
  },
  {
    id: "octc",
    tagZh: "110 kV 无励磁",
    tagEn: "110 kV OCTC",
    promptZh: "50 MVA 变压器，110±2×2.5%/10.5 kV，YNd11。高压中性点调压，适合哪款无励磁分接开关？",
    promptEn: "50 MVA 110±2×2.5%/10.5 kV YNd11, HV neutral off-circuit tapping: pick an OCTC.",
    typeZh: "WSLIV-600Y/72.5-6x5A",
    typeEn: "WSLIV-600Y/72.5-6x5A",
    whyZh: "最低档 276 A，选 600 A；中性点 Um 72.5 kV。",
    whyEn: "276 A at the lowest tap, so 600 A; neutral Um 72.5 kV.",
  },
] as const;

/** Unified AI agent plugin + MCP landing page (`/plugin/`; `/dsh/` and `/mcp/` forward here). */
export function DshGuide() {
  const lang = useAppLang();
  const isZh = lang === "zh";
  const c = dshGuide(lang);
  const DEMO = isZh ? "demo" : "demo-en";
  const m = mcpGuide(lang);
  const a = agentGuide(lang);
  const [copied, setCopied] = useState<string | null>(null);
  const [example, setExample] = useState(0);
  const item = SHOWCASE[example]!;
  const isAuto = item.id === "auto";
  const prompt = isZh ? item.promptZh : item.promptEn;
  const sampleId = "sample-" + item.id;
  const [run, setRun] = useState<Run>("node");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runRefs = useRef<Record<Run, HTMLButtonElement | null>>({ node: null, docker: null });
  const main = useRef<HTMLDivElement>(null);
  const demo = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = demo.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let userPaused = false;
    const tryPlay = () => {
      if (reduce.matches || userPaused) return;
      video.muted = true;
      void video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        tryPlay();
      } else if (!video.paused) {
        video.dataset.autoPaused = "1";
        video.pause();
      }
    }, { threshold: [0, 0.15] });
    observer.observe(video);
    const onPlay = () => {
      userPaused = false;
      delete video.dataset.autoPaused;
    };
    const onPause = () => {
      if (video.dataset.autoPaused === "1") {
        delete video.dataset.autoPaused;
        return;
      }
      userPaused = true;
    };
    const pause = () => {
      if (reduce.matches) {
        video.dataset.autoPaused = "1";
        video.pause();
      }
    };
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    reduce.addEventListener("change", pause);
    return () => {
      observer.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      reduce.removeEventListener("change", pause);
    };
  }, [DEMO]);

  useEffect(() => {
    document.title = `${c.tab} · ${t(lang, "title")}`;
  }, [lang, c.tab]);

  const [legacyServer, setLegacyServer] = useState(false);
  useReveal(main);
  useEffect(() => {
    const revealServer = () => {
      setLegacyServer(location.hash === "#server");
    };
    revealServer();
    window.addEventListener("hashchange", revealServer);
    return () => window.removeEventListener("hashchange", revealServer);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onCopy = async (id: string, text: string) => {
    if (!(await copyText(text))) return false;
    setCopied(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 2000);
    return true;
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
    <div className="page doc-page plugin-page flex w-full min-w-0 flex-1 flex-col">
      <TopBar lang={lang} current="dsh" />

      <div className="doc-scroll">
      <div ref={main} lang={lang} className="cli mcp dsh land mx-auto w-full">
        <div className="plugin-intro">
          <PluginBackground />
          <LandHero title={c.title} lead={c.lead} />
          <div id="install">
            <OtherPlugins key={String(legacyServer)} legacyServer={legacyServer} copy={c} {...copyProps} />
          </div>
          {/* The chevron again (2026-12-21 Eric: 改回那个下拉的 icon); hover only
              darkens it, no disc behind it (不要这种廉价的 hover effect). */}
          <a className="plugin-next" href="#demo" aria-label={c.shotAlt}>
            <ChevronDownIcon className="h-5 w-5" aria-hidden />
          </a>
        </div>

        <div id="demo" className="plugin-demo">
          <figure className="dsh-show">
            <video
              key={DEMO}
              ref={demo}
              src={`${BASE}/plugin/${DEMO}.mp4`}
              poster={`${BASE}/plugin/${DEMO}.webp`}
              aria-label={c.shotAlt}
              width={DEMO_W}
              height={DEMO_H}
              autoPlay
              muted
              loop
              playsInline
              disablePictureInPicture
              preload="auto"
              onClick={(e) => {
                const v = e.currentTarget;
                if (v.paused) void v.play().catch(() => {});
                else v.pause();
              }}
            />
          </figure>
        </div>

        <section className="plugin-examples cli-sec" aria-labelledby="ask-h">
          <h2 id="ask-h">{c.s2t}</h2>
          <div className="plugin-cases" role="group" aria-labelledby="ask-h">
            {SHOWCASE.map((entry, index) => (
              <button key={entry.id} type="button" aria-pressed={example === index} onClick={() => setExample(index)}>
                {isZh ? entry.tagZh : entry.tagEn}
              </button>
            ))}
          </div>
          <div className="plugin-sample" key={item.id} aria-live="polite">
            <div className="sample-text">
              <p>{prompt}</p>
              <button type="button" className="sample-copy" onClick={() => onCopy(sampleId, prompt)}>
                {copied === sampleId ? <CheckIcon className="h-4 w-4" aria-hidden /> : <Square2StackIcon className="h-4 w-4" aria-hidden />}
                {copied === sampleId ? a.copied : isZh ? "复制提问" : "Copy prompt"}
              </button>
              <div className="sample-answer">
                <strong translate="no">{isZh ? item.typeZh : item.typeEn}</strong>
                <p>{isZh ? item.whyZh : item.whyEn}</p>
              </div>
            </div>
            <div className="sample-diagram" inert>
              <TransformerSketch
                lang={lang}
                kind={isAuto ? "auto" : "two_winding"}
                tapPoint={isAuto ? "auto_mv_line" : "neutral"}
                winding="star"
                tapKv={isAuto ? 115 : 110}
                hvKv={isAuto ? 225 : 110}
                mvKv={isAuto ? 115 : 10.5}
                octc={item.id === "octc"}
                onTap={() => {}}
              />
            </div>
          </div>
        </section>

        <LandEdges id="dsh-edge-h" title={m.edgeT} names={m.edges} lang={lang} />
        {legacyServer && <details id="server" className="land-more" open>
          <summary>
            <span className="land-more-head land-more-t">
              <ServerStackIcon className="h-5 w-5 shrink-0" aria-hidden />
              {m.serverT}
            </span>
            <ChevronDownIcon className="land-more-chev h-4 w-4" aria-hidden />
          </summary>
          <p className="land-more-lead">{m.serverB}</p>
          <ol className="cli-steps mcp-server-steps">
            <GuideStep n={1} title={m.download}>
              <div className="mcp-dl">
                <div className="mcp-dl-main">
                  <span className="mcp-dl-icon" aria-hidden>
                    <DocumentIcon className="h-5 w-5" />
                  </span>
                  <div className="mcp-dl-text">
                    <p className="mcp-dl-name">{MCP_FILES.js}</p>
                    <p className="mcp-dl-meta">Node.js 20+ · {MCP_FILE_SIZE}</p>
                  </div>
                  <a className="mcp-btn" href={mcpFileUrl(MCP_FILES.js)} download>
                    <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
                    {m.download}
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
                      <a className="mcp-btn-ghost" href={mcpFileUrl(file)} aria-label={`${m.download}: ${file}`}>
                        <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
                        {m.download}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </GuideStep>
            <GuideStep n={2} title={m.runT}>
              <div className="cli-tabs mcp-run-tabs" role="tablist" aria-label={m.runT} onKeyDown={onRunKey}>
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
                  <code>{`{"ok":true,"version":"${DOWNLOAD_VERSION}"}`}</code>
                </p>
              </div>
            </GuideStep>
            <GuideStep n={3} title={m.addT} body={m.addB}>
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
        </details>}

        <div className="cli-end">
          <p className="cli-limit">
            <ExclamationTriangleIcon className="h-4 w-4 shrink-0" aria-hidden />
            {a.limit}
          </p>
          {legacyServer && <span className="mcp-end-links">
            <a className="cli-link" href={MCP_DOCS_URL} target="_blank" rel="noreferrer">
              MCP {m.docs}
              <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" aria-hidden />
            </a>
          </span>}
        </div>
      </div>

      <footer className="page-foot">
        <nav aria-label={t(lang, "title")}>
          <Link href="/">{t(lang, "title")}</Link>
          <Link href="/terms/">{t(lang, "navTerms")}</Link>
          <Link href="/privacy/">{t(lang, "navPrivacy")}</Link>
        </nav>
      </footer>
      </div>
    </div>
  );
}

function PluginBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !canvas.getContext("webgl")) return;
    const gradient = new Gradient();
    // The library's default adds classes to the parent on a delayed timer,
    // which outlives a Next.js navigation. Only this canvas needs the class.
    gradient.addIsLoadedClass = () => {
      // Slow the existing mesh without changing the initial wave pattern.
      gradient.uniforms.u_global.value.noiseSpeed.value *= 0.4;
      // Broader noise: fewer, larger tones inside the one swell.
      const freq = gradient.uniforms.u_global.value.noiseFreq;
      freq.value = [freq.value[0] * 0.55, freq.value[1] * 0.55];
      requestAnimationFrame(() => canvas.classList.add("isLoaded"));
    };
    gradient.initGradient("#plugin-gradient");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let playing = true;
    const sync = () => {
      const next = visible && !document.hidden && !reduce.matches;
      if (next === playing) return;
      playing = next;
      if (playing) gradient.play();
      else gradient.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      gradient.pause();
      gradient.disconnect();
      gradient.el = null;
    };
  }, []);
  return (
    <div className="plugin-field" aria-hidden>
      <div className="plugin-swell">
        <canvas ref={ref} id="plugin-gradient" />
      </div>
    </div>
  );
}
