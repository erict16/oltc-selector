"use client";

import {
  DownloadIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CopyIcon,
  WrenchIcon,
} from "@/components/icons";
import { useEffect, useRef, useState } from "react";
import { useAppLang } from "@/components/LangProvider";
import { Streamed, streamTokens } from "@/components/Landing";
import { type CopyProps } from "@/components/GuideParts";
import type { DshGuideCopy } from "@/lib/i18nDsh";
import { RELEASE_TAG, DSH_FILE, DSH_PACKAGE, MCP_FILES, mcpFileUrl } from "@/lib/mcpRelease";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const LOCAL_JSON = `{
  "mcpServers": {
    "oltc-selector": {
      "command": "npx",
      "args": ["-y", "-p", "oltc-selector@latest", "oltc-mcp"]
    }
  }
}`;

/**
 * Each sentence names the one command the agent runs (#149). The plugin comes
 * from npm (`oltc-mcp setup`, scripts/oltc-setup.ts): no git, no github.com,
 * and npm mirrors work. An agent cannot type /plugin commands, and the tools
 * load in a new chat, so every sentence says both.
 */
const SETUP = (agent: string) => `npx -y oltc-selector@latest setup ${agent}`;
const setupZh = (agent: string, extra = "") =>
  `在终端运行 ${SETUP(agent)}，安装 OLTC 选型插件${extra}。装好后提醒我新开一个对话。`;
const setupEn = (agent: string, extra = "") =>
  `Run ${SETUP(agent)} in a terminal to install the OLTC Selector plugin${extra}, then remind me to start a new chat.`;

/** The agents, the ones Chinese users reach for first. */
export const PLUGIN_HOSTS = [
  {
    id: "dsh",
    name: "DeepSeek Harness",
    // The DSH agent installs with its own plugin_manager tool, straight from npm.
    // It refuses a name that is already installed, so an older version goes first.
    sayZh: `用 plugin_manager 安装并启用 DeepSeek Harness 插件 ${DSH_PACKAGE}；如果装过旧版，先卸载再装。`,
    sayEn: `Use plugin_manager to install and enable the DeepSeek Harness plugin ${DSH_PACKAGE}. If an older version is installed, remove it first.`,
    manual: SETUP("dsh"),
    howZh: "或先完全退出 DeepSeek Harness，再在命令行（终端）里运行：",
    howEn: "Or quit DeepSeek Harness fully, then run this in a terminal:",
  },
  {
    id: "workbuddy",
    name: "WorkBuddy",
    sayZh: `在终端运行 ${SETUP("workbuddy")}，把它输出的两行命令发给我，我在对话框里逐行输入。`,
    sayEn: `Run ${SETUP("workbuddy")} in a terminal and show me the two lines it prints, so I can type them in this chat.`,
    manual: SETUP("workbuddy"),
    howZh: "在命令行（终端）里运行，再把它输出的两行逐行输入 WorkBuddy 的对话框：",
    howEn: "Run this in a terminal, then type the two lines it prints in the WorkBuddy chat:",
  },
  {
    id: "claude",
    name: "Claude Code",
    sayZh: setupZh("claude"),
    sayEn: setupEn("claude"),
    manual: SETUP("claude"),
    howZh: "在命令行（终端）里运行，然后新开一个对话：",
    howEn: "Run this in a terminal, then start a new chat:",
  },
  {
    id: "codex",
    name: "Codex",
    // Codex's sandbox has no network and cannot write ~/.codex: the agent must ask.
    sayZh: setupZh("codex", "（要联网并写入 ~/.codex，请先向我申请权限）"),
    sayEn: setupEn("codex", " (it needs the network and writes to ~/.codex, so ask me for permission first)"),
    manual: SETUP("codex"),
    howZh: "在命令行（终端）里运行，然后新开一个对话：",
    howEn: "Run this in a terminal, then start a new chat:",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    sayZh: setupZh("antigravity"),
    sayEn: setupEn("antigravity"),
    manual: SETUP("antigravity"),
    howZh: "在命令行（终端）里运行，然后新开一个对话：",
    howEn: "Run this in a terminal, then start a new chat:",
  },
  {
    id: "mcp",
    name: "MCP",
    sayZh: `把 OLTC 选型 MCP 服务加到你的 MCP 配置里：名称 oltc-selector，命令 npx，参数 -y -p oltc-selector@latest oltc-mcp。配好后提醒我重启。`,
    sayEn: `Add the OLTC Selector MCP server to your MCP config: name oltc-selector, command npx, arguments -y -p oltc-selector@latest oltc-mcp. Then remind me to restart.`,
    manual: LOCAL_JSON,
    howZh: "把这段加到 AI 工具的 MCP 配置文件（mcp.json）里：",
    howEn: "Add this to your AI tool's MCP config file (mcp.json):",
  },
] as const;

type HostId = (typeof PLUGIN_HOSTS)[number]["id"];

const MARK: Partial<Record<HostId, string>> = {
  dsh: "deepseek.svg",
  claude: "claude.webp",
  codex: "codex.webp",
  workbuddy: "workbuddy.webp",
  antigravity: "antigravity.webp",
};

function Mark({ id }: { id: HostId }) {
  if (id === "mcp") {
    return (
      <span className="plug-mark" aria-hidden>
        <WrenchIcon className="h-4 w-4" />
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
  legacyServer = false,
  copy,
  copied,
  copyLabel,
  copiedLabel,
  onCopy,
}: {
  onCopy: (id: string, text: string) => Promise<boolean>;
  legacyServer?: boolean;
  copy: DshGuideCopy;
} & Omit<CopyProps, "onCopy">) {
  const [cur, setCur] = useState<HostId>(legacyServer ? "mcp" : "dsh");
  const [manualOpen, setManualOpen] = useState(false);
  const isZh = useAppLang() === "zh";
  const h = PLUGIN_HOSTS.find((x) => x.id === cur)!;
  const sayId = `plug-${h.id}-say`;
  const cmdId = `plug-${h.id}-cmd`;
  const sayText = isZh ? h.sayZh : h.sayEn;

  // A plain button + menu, not <details>: Safari and iOS never focus a
  // tapped button, so closing on blur shut the menu before the tap on an
  // option landed (the pick went nowhere). The menu also stays mounted so
  // it can fade both ways.
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [opensUp, setOpensUp] = useState(false);
  const openPicker = () => {
    const el = picker.current;
    if (el) {
      const bounds = el.getBoundingClientRect();
      const need = (menu.current?.offsetHeight ?? 0) + 12;
      setOpensUp(window.innerHeight - bounds.bottom < need && bounds.top > window.innerHeight / 2);
    }
    setPickerOpen(true);
  };
  const closePicker = (refocus = true) => {
    setPickerOpen(false);
    if (refocus) trigger.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!pickerOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (!picker.current?.contains(event.target as Node)) setPickerOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [pickerOpen]);

  const isCopied = copied === sayId;
  // Only the sentence shown on arrival streams in, and only until it changes.
  const [firstSay, setFirstSay] = useState<string | null>(sayId);
  if (firstSay && firstSay !== sayId) setFirstSay(null);
  const hostName = (host: (typeof PLUGIN_HOSTS)[number]) =>
    host.id === "mcp" ? copy.otherMcp : host.name;

  return (
    <section aria-label={copy.plugT}>
      <div className="pa-install">
        <div className="pa-composer">
          {/* On arrival the sentence streams in as an assistant's reply would,
              once; switching assistant just rises the new one in. */}
          {firstSay === sayId ? (
            <p className="pa-prompt is-streaming" key={cur} translate="no">
              <Streamed
                text={sayText}
                step={Math.min(37, 635 / Math.max(1, streamTokens(sayText).filter((x) => x.trim()).length))}
                start={755}
                cls="pa-tok"
              />
            </p>
          ) : (
            <p className="pa-prompt" key={cur} translate="no">{sayText}</p>
          )}
          <div className="pa-tools">
            <div
              className={`pa-picker${pickerOpen ? " is-open" : ""}${opensUp ? " opens-up" : ""}`}
              ref={picker}
              onKeyDown={(e) => {
                if (e.key === "Escape" && pickerOpen) closePicker();
              }}
              onBlur={(e) => {
                // Only a real move of focus elsewhere (Tab) closes it; a tap on
                // a non-focusable spot gives no relatedTarget and is left to
                // the pointerdown check above.
                const next = e.relatedTarget as Node | null;
                if (next && !e.currentTarget.contains(next)) setPickerOpen(false);
              }}
            >
              <button
                type="button"
                className="pa-trigger"
                ref={trigger}
                title={copy.plugT}
                aria-haspopup="true"
                aria-expanded={pickerOpen}
                aria-controls="pa-options"
                onClick={() => (pickerOpen ? closePicker(false) : openPicker())}
              >
                <Mark key={cur} id={cur} />
                <span>{hostName(h)}</span>
                <ChevronDownIcon className="h-4 w-4" aria-hidden />
              </button>
              <div
                id="pa-options"
                className="pa-options"
                ref={menu}
                role="group"
                aria-label={copy.plugT}
                inert={!pickerOpen}
              >
                {PLUGIN_HOSTS.filter((host) => legacyServer || host.id !== "mcp").map((host) => (
                  <button
                    key={host.id}
                    type="button"
                    aria-pressed={host.id === cur}
                    onClick={() => {
                      setCur(host.id);
                      closePicker();
                    }}
                  >
                    <Mark id={host.id} />
                    {hostName(host)}
                    {host.id === cur && <CheckIcon className="h-4 w-4" aria-hidden />}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              aria-label={isCopied ? copiedLabel : copy.copyName}
              className="pa-copy"
              data-done={isCopied}
              onClick={async () => {
                await onCopy(sayId, sayText);
              }}
            >
              {isCopied ? <CheckIcon className="h-4 w-4" aria-hidden /> : <CopyIcon className="h-4 w-4" aria-hidden />}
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
        <div className="pa-extras">
          <button
            type="button"
            className="pa-extra-btn"
            aria-expanded={manualOpen}
            aria-controls="pa-manual-panel"
            onClick={() => setManualOpen((v) => !v)}
          >
            <ChevronRightIcon className="pa-extra-caret h-3.5 w-3.5" aria-hidden />
            <span>{isZh ? "手动安装" : "Manual installation"}</span>
          </button>
          {cur === "dsh" && (
            <a className="pa-offline" href={mcpFileUrl(DSH_FILE)} download title={copy.zipB}>
              <DownloadIcon className="h-3.5 w-3.5" aria-hidden />
              {copy.zipLink}
            </a>
          )}
          {cur === "mcp" && (
            <a className="pa-offline" href={mcpFileUrl(MCP_FILES.js)} download title={RELEASE_TAG}>
              <DownloadIcon className="h-3.5 w-3.5" aria-hidden />
              {isZh ? "离线 MCP 单文件" : "Offline MCP file"}
              <span>{RELEASE_TAG}</span>
            </a>
          )}
        </div>
        <div id="pa-manual-panel" className={manualOpen ? "pa-manual is-open" : "pa-manual"} inert={!manualOpen}>
          <div className="pa-manual-inner">
            <div className="pa-manual-card">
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
          </div>
        </div>
      </div>
    </section>
  );
}

function SmallCopy({ done, label, onClick }: { done: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" className="plug-copy" onClick={onClick}>
      {done ? <CheckIcon className="h-4 w-4" aria-hidden /> : <CopyIcon className="h-4 w-4" aria-hidden />}
      <span>{label}</span>
    </button>
  );
}
