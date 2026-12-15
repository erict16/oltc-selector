"use client";

import {
  ArrowDownTrayIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  Square2StackIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { useAppLang } from "@/components/LangProvider";
import { type CopyProps } from "@/components/AgentsGuide";
import type { DshGuideCopy } from "@/lib/i18nDsh";
import { DSH_FILE, DSH_FILE_SIZE, DSH_PACKAGE, MCP_FILES, mcpFileUrl } from "@/lib/mcpRelease";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const REPO = "erict16/oltc-selector";
const ID = "oltc-selector@oltc-selector";
const NPX = "npx -y -p oltc-selector@latest oltc-mcp";

const LOCAL_JSON = `{
  "mcpServers": {
    "oltc-selector": {
      "command": "npx",
      "args": ["-y", "-p", "oltc-selector@latest", "oltc-mcp"]
    }
  }
}`;

const MARKET_ZH = `帮我安装 OLTC 选型插件：添加插件市场 ${REPO}，然后安装 ${ID}。`;
const MARKET_EN = `Install the OLTC Selector plugin: add marketplace ${REPO}, then install ${ID}.`;

/** The agents, the ones Chinese users reach for first (2026-12-15 Eric: add
 *  Kimi; 智谱 tried and dropped the same day). Kimi Code takes the selector as
 *  an MCP server (its docs: ~/.kimi-code/mcp.json, /reload). */
export const PLUGIN_HOSTS = [
  {
    id: "dsh",
    name: "DeepSeek Harness",
    sayZh: `帮我安装 DeepSeek Harness 插件 ${DSH_PACKAGE}，装好后启用它。`,
    sayEn: `Install the DeepSeek Harness plugin ${DSH_PACKAGE} for me and enable it.`,
    manual: `dsh plugin --profile <profile> add ${DSH_PACKAGE}`,
    howZh: "或在命令行（终端）里运行，把 <profile> 换成你的 DSH 配置名：",
    howEn: "Or run this in a terminal, with <profile> set to your DSH profile:",
  },
  {
    id: "kimi",
    name: "Kimi Code",
    sayZh: `帮我在 Kimi Code 里配置 OLTC 选型 MCP：用 ${NPX} 启动（stdio），配好后 /reload，再告诉我。`,
    sayEn: `Add the OLTC Selector MCP server to Kimi Code: start it with "${NPX}" (stdio), then /reload and tell me when it is ready.`,
    manual: LOCAL_JSON,
    howZh: "把这段加到 ~/.kimi-code/mcp.json，再在 Kimi Code 里输入 /reload：",
    howEn: "Add this to ~/.kimi-code/mcp.json, then type /reload in Kimi Code:",
  },
  {
    id: "workbuddy",
    name: "WorkBuddy",
    sayZh: MARKET_ZH,
    sayEn: MARKET_EN,
    manual: `/plugin marketplace add ${REPO}\n/plugin install ${ID}`,
    howZh: "在 WorkBuddy 的对话框里逐行输入：",
    howEn: "Type these in the WorkBuddy chat, one line at a time:",
  },
  {
    id: "claude",
    name: "Claude Code",
    sayZh: MARKET_ZH,
    sayEn: MARKET_EN,
    manual: `/plugin marketplace add ${REPO}\n/plugin install ${ID}`,
    howZh: "在 Claude Code 的对话框里逐行输入：",
    howEn: "Type these in the Claude Code chat, one line at a time:",
  },
  {
    id: "codex",
    name: "Codex",
    sayZh: MARKET_ZH,
    sayEn: MARKET_EN,
    manual: `codex plugin marketplace add ${REPO}\ncodex plugin add ${ID}`,
    howZh: "在命令行（终端）里逐行运行：",
    howEn: "Run these in a terminal, one line at a time:",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    sayZh: `帮我安装 OLTC 选型插件：从 https://github.com/${REPO} 下载并安装 plugins/oltc-selector，装好后告诉我。`,
    sayEn: `Install the OLTC Selector plugin from https://github.com/${REPO} (folder plugins/oltc-selector) and tell me when it is ready.`,
    manual: `git clone https://github.com/${REPO}\ncd oltc-selector\nagy plugin install plugins/oltc-selector`,
    howZh: "在命令行（终端）里逐行运行：",
    howEn: "Run these in a terminal, one line at a time:",
  },
  {
    id: "mcp",
    name: "MCP",
    sayZh: `帮我配置 OLTC 选型 MCP：用 ${NPX} 启动服务，配好后告诉我。`,
    sayEn: `Configure the OLTC Selector MCP server with "${NPX}" and tell me when it is ready.`,
    manual: LOCAL_JSON,
    howZh: "把这段加到 AI 工具的 MCP 配置文件（mcp.json）里：",
    howEn: "Add this to your AI tool's MCP config file (mcp.json):",
  },
] as const;

type HostId = (typeof PLUGIN_HOSTS)[number]["id"];

const MARK: Partial<Record<HostId, string>> = {
  dsh: "deepseek.svg",
  kimi: "kimi.svg",
  claude: "claude.webp",
  codex: "codex.webp",
  workbuddy: "workbuddy.webp",
  antigravity: "antigravity.webp",
};

function Mark({ id }: { id: HostId }) {
  if (id === "mcp") {
    return (
      <span className="plug-mark plug-mark-mcp" aria-hidden>
        <WrenchScrewdriverIcon className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className={`plug-mark plug-mark-${id}`} aria-hidden>
      <img src={`${BASE}/brand/${MARK[id]}`} alt="" width={40} height={40} />
      {id === "codex" && <img className="is-dark" src={`${BASE}/brand/codex-dark.webp`} alt="" width={40} height={40} />}
    </span>
  );
}

export function OtherPlugins({
  copy,
  copied,
  copyLabel,
  copiedLabel,
  onCopy,
}: {
  onCopy: (id: string, text: string) => Promise<boolean>;
  copy: DshGuideCopy;
} & Omit<CopyProps, "onCopy">) {
  const [cur, setCur] = useState<HostId>("dsh");
  const [completed, setCompleted] = useState<string | null>(null);
  const isZh = useAppLang() === "zh";
  const h = PLUGIN_HOSTS.find((x) => x.id === cur)!;
  const sayId = `plug-${h.id}-say`;
  const cmdId = `plug-${h.id}-cmd`;
  const sayText = isZh ? h.sayZh : h.sayEn;
  const name = cur === "mcp" ? (isZh ? "AI 助手" : "AI agent") : h.name;

  const picker = useRef<HTMLDetailsElement>(null);
  const closePicker = () => {
    const el = picker.current;
    if (!el) return;
    el.open = false;
    el.querySelector("summary")?.focus();
  };
  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      const el = picker.current;
      if (el?.open && !el.contains(event.target as Node)) el.open = false;
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  const isCopied = copied === sayId;
  const ready = completed === sayId + sayText;
  const hostName = (host: (typeof PLUGIN_HOSTS)[number]) =>
    host.id === "mcp" ? copy.otherMcp : host.name;

  return (
    <section className="pa" aria-label={copy.plugT}>
      <div className="pa-install">
        <div className="pa-composer">
          <p className="pa-prompt" key={cur} translate="no">{sayText}</p>
          <div className="pa-tools">
            <details
              className="pa-picker"
              ref={picker}
              onToggle={(event) => {
                const el = event.currentTarget;
                if (!el.open) return;
                const menu = el.querySelector<HTMLElement>(".pa-options");
                const bounds = el.getBoundingClientRect();
                el.classList.toggle("opens-up", window.innerHeight - bounds.bottom < (menu?.offsetHeight ?? 0) + 12 && bounds.top > window.innerHeight / 2);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") closePicker();
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
              }}
            >
              <summary title={copy.plugT}>
                <Mark key={cur} id={cur} />
                <span>{hostName(h)}</span>
                <ChevronDownIcon className="h-4 w-4" aria-hidden />
              </summary>
              <div className="pa-options" role="group" aria-label={copy.plugT}>
                {PLUGIN_HOSTS.map((host) => (
                  <button
                    key={host.id}
                    type="button"
                    aria-pressed={host.id === cur}
                    onClick={() => {
                      setCur(host.id);
                      setCompleted(null);
                      closePicker();
                    }}
                  >
                    <Mark id={host.id} />
                    {hostName(host)}
                    {host.id === cur && <CheckIcon className="h-4 w-4" aria-hidden />}
                  </button>
                ))}
              </div>
            </details>
            <button
              type="button"
              aria-label={isCopied ? copiedLabel : copy.copyName}
              className="pa-copy"
              data-done={isCopied}
              onClick={async () => {
                if (await onCopy(sayId, sayText)) setCompleted(sayId + sayText);
              }}
            >
              {isCopied ? <CheckIcon className="h-4 w-4" aria-hidden /> : <Square2StackIcon className="h-4 w-4" aria-hidden />}
              <span aria-live="polite">
                {isCopied ? copiedLabel : (
                  <>
                    <span className="pa-copy-long">{copy.copyName}</span>
                    <span className="pa-copy-short">{copyLabel}</span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
        <ol className="pa-progress" data-ready={ready}>
          <li>{ready && <CheckIcon className="h-3.5 w-3.5" aria-hidden />}{ready ? copiedLabel : isZh ? copy.copyName : "Copy prompt"}</li>
          <li>{isZh ? `发给 ${name}` : `Send to ${name}`}</li>
          <li>{isZh ? "输入工况参数" : "Enter transformer data"}</li>
        </ol>
        <div className="pa-extras">
          <details className="plug-more">
            <summary>
              <ChevronRightIcon className="plug-more-caret h-4 w-4" aria-hidden />
              <span>{isZh ? "手动安装" : "Manual installation"}</span>
            </summary>
            <div className="plug-more-body">
              {cur === "dsh" && (
                <ol className="plug-steps">
                  <li>{isZh ? <>打开「{copy.fWhereV}」</> : <>Open {copy.fWhereV}</>}</li>
                  <li>
                    <span>{isZh ? "填入" : "Enter"}</span>
                    <code translate="no">{DSH_PACKAGE}</code>
                    <SmallCopy
                      done={copied === "plug-dsh-name"}
                      label={copied === "plug-dsh-name" ? copiedLabel : isZh ? "复制" : "Copy"}
                      onClick={() => onCopy("plug-dsh-name", DSH_PACKAGE)}
                    />
                  </li>
                  <li>{copy.fThenV}</li>
                </ol>
              )}
              <div className="plug-more-head">
                <span>{isZh ? h.howZh : h.howEn}</span>
                <SmallCopy
                  done={copied === cmdId}
                  label={copied === cmdId ? copiedLabel : copyLabel}
                  onClick={() => onCopy(cmdId, h.manual)}
                />
              </div>
              <pre className="plug-code" translate="no">
                <code>{h.manual}</code>
              </pre>
            </div>
          </details>
          {cur === "dsh" && (
            <a className="pa-offline" href={mcpFileUrl(DSH_FILE)} download title={copy.zipB}>
              <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
              {isZh ? "DeepSeek Harness 离线包" : "DeepSeek Harness offline"}
              <span>{DSH_FILE_SIZE}</span>
            </a>
          )}
          {(cur === "kimi" || cur === "mcp") && (
            <a className="pa-offline" href={mcpFileUrl(MCP_FILES.js)} download>
              <ArrowDownTrayIcon className="h-4 w-4" aria-hidden />
              {isZh ? "离线 MCP 单文件" : "Offline MCP file"}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function SmallCopy({ done, label, onClick }: { done: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" className="plug-copy" onClick={onClick}>
      {done ? <CheckIcon className="h-4 w-4" aria-hidden /> : <Square2StackIcon className="h-4 w-4" aria-hidden />}
      <span>{label}</span>
    </button>
  );
}
